
/**
 * https://github.com/mahan-ameri/Lyrica.js/blob/main/Lyrica.js
 * 源代码来自Lyrica.js 然后新增了destroy方法
 */
class Lyrica {
  constructor(lyrics, options, callback) {
    this.lyricsText = lyrics;
    this.options = options;
    this.callbackFunction = callback;

    this.times = [];
    this.lines = [];
    this.linesCounts = []
    this.metadata = {};

    this.gCurrentLyric, this.lastPlayedLyric;
    this.contaScroll = true;
    this.listenerController = new AbortController();
    this.resumeTimer = undefined;

    this.validateInputs();
    this.parseLrc(lyrics);
  }

  destroy() {
    if (this.listenerController.signal.aborted) return;

    this.listenerController.abort();
    this.pause?.();
    clearTimeout(this.resumeTimer);
    this.resumeTimer = undefined;
  }

  validateInputs() {
    const { lyricsText } = this;
    let { options } = this;
    const validTypes = ["sync", "render", "parse"];
    const validAnimationTypes = ["scroll", "solid"];
    const validAlignmentTypes = ["top", "center", "bottom"]
    const defaults = {
      type: "parse",
      offset: undefined,
      isAdvanced: false,
      doAdvanced: undefined,
      autoStart: true,
      singleElementRender: false,
      animations: {
        type: "solid",
        autoScroll: true,
        wheelScroll: true,
        touchScroll: true,
        changeOnclick: true,
        activeLineAlignment: "center",
        positionOffset: 0
      }
    }
    const optionsDataTypes = {
      boolean: ["isAdvanced", "doAdvanced", "autoStart", "singleElementRender"],
      string: ["type"],
      object: ["animations", "audioElement", "containerElement"],
      number: ["offset"]
    }
    const animationsDataTypes = {
      boolean: ["autoScroll", "wheelScroll", "touchScroll", "changeOnclick"],
      string: ["type", "activeLineAlignment"],
      number: ["positionOffset"]
    }

    const checkConds = function (consArray) {
      for (const cond of consArray) {
        if (cond[0]) {
          throw new Error(cond[1])
        }
      }
    }
    const getRequiredOptionsByType = function () {
      switch (options.type) {
        case "parse":
          return [];
        case "render":
          return ['containerElement'];
        default:
          return ['audioElement', 'containerElement'];
      }
    }


    const basicConds = [
          /*lyric*/[typeof lyricsText !== "string", "Lyric is required and should be a string."],
          /*options*/[!options || typeof options !== "object" || Array.isArray(options), "Options object is required."]
    ]
    checkConds(basicConds)

    //  Validating options data types.
    for (const dtyp in optionsDataTypes) {
      for (const optn of optionsDataTypes[dtyp]) {
        if (options[optn] !== undefined && (typeof options[optn] !== dtyp ||
          (dtyp === "object" && (options[optn] === null || Array.isArray(options[optn]))) ||
          (dtyp === "number" && !Number.isFinite(options[optn])))) {
          throw new Error(`${optn} has to be a/an ${dtyp}.`)
        }
      }
    }

    //  Validating animation option data types.
    for (const dtyp in animationsDataTypes) {
      for (const animOptn of animationsDataTypes[dtyp]) {
        const value = options.animations?.[animOptn];
        if (value !== undefined && (typeof value !== dtyp || (dtyp === "number" && !Number.isFinite(value)))) {
          throw new Error(`${animOptn} has to be a/an ${dtyp}.`)
        }
      }
    }

    //  Handling Default Options.
    const mergedOptions = { ...defaults, ...options, animations: { ...defaults.animations, ...options.animations } }

    options = mergedOptions;
    options.doAdvanced = options.doAdvanced === undefined ? options.isAdvanced : options.doAdvanced;
    options.singleElementRender = options.type === "render" && options.singleElementRender;

    this.options = options;

    //  Validating options.
    const AudioElement = options.audioElement?.ownerDocument?.defaultView?.HTMLAudioElement ?? globalThis.HTMLAudioElement;
    const optionsConds = [
          /*options-type*/[options.type && !validTypes.includes(options.type), `"${options.type}" is not a valid type.\n- (Valid Types: "${validTypes.join('", "')}")`],
          /*options-animations-type*/[options.animations && !validAnimationTypes.includes(options.animations.type), `"${this.options.animations.type}" is not a valid animation type.\n- (Valid Animations: "${validAnimationTypes.join('", "')}")`],
          /*options-animations-activeAlignment*/[options.animations && !validAlignmentTypes.includes(options.animations.activeLineAlignment), `"${this.options.animations.activeLineAlignment}" is not a valid active-line aligment type.\n- (Valid Aligment types: "${validAlignmentTypes.join('", "')}")`],
          /*options-audioElement*/[options.audioElement && !(options.audioElement instanceof AudioElement), "Invalid audio element: Please provide a valid `<audio>` HTML element."]
    ]
    checkConds(optionsConds)

    //  Checking required options.
    const requiredOptions = getRequiredOptionsByType();
    const missingOptions = requiredOptions.filter(option => !options[option]);
    if (missingOptions.length > 0) {
      throw new Error(`Required attributes are missing: "${missingOptions.join('", "')}"`);
    }
  }

  parseLrc(lrcText) {
    const { options } = this;
    this.times = [];
    this.lines = [];
    this.metadata = {};
    let linesCounts = [];
    const entries = [];

    const lines = lrcText.split(/\r?\n|\r|\n/g);

    for (const line of lines) {
      const parsedTimeAndText = this.parseTimeAndText(line);

      if (parsedTimeAndText) {
        const { times, text, counter } = parsedTimeAndText;

        if (options.isAdvanced && options.doAdvanced) {
          const advancedTimes = times.pop();
          for (const time of advancedTimes) {
            const millis = this.timeToMilliseconds(time);
            if (!isNaN(millis)) {
              entries.push({ time: millis })
            }

          }
        }

        for (const time of times) {
          const millis = this.timeToMilliseconds(time)
          if (!isNaN(millis)) {
            entries.push({ time: millis, lyric: text, counter: counter })
          }
        }
      }
    }

    entries.sort((a, b) => a.time - b.time);
    this.times = entries.map(entry => entry.time);
    this.lines = entries.filter(entry => entry.lyric !== undefined).map(entry => entry.lyric);
    linesCounts = entries.filter(entry => entry.counter !== undefined && entry.counter !== null).map(entry => entry.counter);

    const result = [];
    linesCounts.reduce((sum, count) => {
      result.push(sum)
      return sum += count
    }, 0)

    this.linesCounts = result;

    this.offset = this.options.offset ?? (Number.isFinite(Number(this.metadata.offset)) ? Number(this.metadata.offset) : 0);

    this.typesHandler()
  }

  typesHandler() {
    const { options, times } = this;

    if (times.length == 0) return

    switch (this.options.type) {
      case "parse":
        break
      case "render":
        this.container = options.containerElement
        this.renderLyrics(undefined, options.singleElementRender)
        break
      case "sync":
        this.container = options.containerElement
        this.audio = options.audioElement
        if (options.animations.type === "scroll") {
          this.scrollSyncHandler()
        }
        this.syncLyrics()
        break
    }
  }

  scrollToActive(lyricIndex) {
    const containerHeight = this.container.offsetHeight;
    const lyricEl = this.container.querySelector(`.lyric:nth-child(${(lyricIndex + 1)})`);
    if (!lyricEl) return;
    const lyricHeight = lyricEl.offsetHeight;
    const lyricTop = lyricEl.offsetTop;
    const offset = this.options.animations.positionOffset

    let scrollLength;
    switch (this.options.animations.activeLineAlignment) {
      case 'center':
        scrollLength = (lyricTop - ((containerHeight / 2) - (lyricHeight / 2))) + offset
        break;
      case 'top':
        scrollLength = (lyricTop - (lyricHeight / 2)) + offset
        break;
      default:
        scrollLength = (lyricTop - ((containerHeight) - (lyricHeight))) + offset
        break;
    }

    this.container.scrollTo({
      top: scrollLength,
      behavior: 'smooth'
    });
  }

  scrollSyncHandler() {
    this.container.scrollTo({ top: 0 });
    const { signal } = this.listenerController;
    let isTouching = false;
    const { wheelScroll, touchScroll, changeOnclick } = this.options.animations;
    const pauseAutoScroll = () => {
      clearTimeout(this.resumeTimer);
      this.resumeTimer = undefined;
      this.contaScroll = false;
    };
    const resumeAutoScroll = (lyricIndex = this.gCurrentLyric?.[2] ?? -1) => {
      clearTimeout(this.resumeTimer);
      this.resumeTimer = undefined;
      this.contaScroll = true;
      if (this.options.animations.autoScroll) {
        this.scrollToActive(lyricIndex);
      }
    };
    const scheduleResume = (delay) => {
      clearTimeout(this.resumeTimer);
      this.resumeTimer = isTouching
        ? undefined
        : setTimeout(() => resumeAutoScroll(), delay);
    };

    if (wheelScroll) {
      this.container.addEventListener("wheel", () => {
        pauseAutoScroll();
        scheduleResume(2150);
      }, { passive: true, signal });
    }

    if (touchScroll) {
      this.container.addEventListener("touchstart", () => {
        isTouching = true;
        pauseAutoScroll();
      }, { passive: true, signal });
      const finishTouch = (event) => {
        isTouching = event.touches.length > 0;
        scheduleResume(2000);
      };
      this.container.addEventListener("touchend", finishTouch, { passive: true, signal });
      this.container.addEventListener("touchcancel", finishTouch, { passive: true, signal });
    }

    if (changeOnclick) {
      this.container.addEventListener("click", (e) => {
        const lyric = e.target.closest?.(".lyric");
        const lyricIndex = Array.from(this.container.children).indexOf(lyric);
        if (lyricIndex === -1) return;

        const time = lyric.getAttribute("data-time");
        if (time === null || time.trim() === "" || !Number.isFinite(Number(time))) return;

        this.audio.currentTime = Math.max(0, Number(time)) / 1000;
        resumeAutoScroll(lyricIndex);
      }, { signal })
    }

    this.renderLyrics()
  }

  parseTimeAndText(line) {
    const { options } = this
    const timeRegex = /\[(\d+):(\d{2})\.(\d{1,5})\]/g;
    const metaRegex = /\[([a-zA-Z0-9]+):\s*([^\]]+)\]/;
    const advancedRegex = /<(\d{2}):(\d{2})\.(\d{2,3})>([^<]*)/g;
    const times = [], advancedTimes = [], texts = [];
    let match, hasTime = false, lineText, counter = null;

    //  Storing multiple line-times(not word-times)
    while ((match = timeRegex.exec(line)) !== null) {
      hasTime = true
      const [_, min, sec, ms] = match;
      times.push([min, sec, ms])
    }

    if (hasTime) {
      const lastMatch = [...line.matchAll(timeRegex)].pop();
      lineText = lastMatch ? line.slice(lastMatch.index + lastMatch[0].length) : false;

      //  Storing word-times(advanced)
      if (lineText !== false && options.isAdvanced) {
        let match;

        while ((match = advancedRegex.exec(lineText)) !== null) {
          const [_, min, sec, ms] = match;
          advancedTimes.push([min, sec, ms]);
          texts.push(match[4]);
        }
        if (options.doAdvanced) {
          times.push(advancedTimes)
        }


        counter = options.doAdvanced ? texts.length + 1 : null

        if (texts.length === 0) texts.push(lineText)
      }
      const text = options.isAdvanced ? options.doAdvanced ? texts : String(texts.join('')) : lineText

      return { times, text, counter };
    } else if (line !== '') {
      const metaMatch = metaRegex.exec(line)
      if (metaMatch) {
        this.metadata[metaMatch[1]] = metaMatch[2];
      }
    }
    return false
  }

  timeToMilliseconds([min, sec, ms]) {
    const calcMs = ms * Math.pow(10, 3 - ms.length);
    return (parseInt(min) * 60 * 1000 + parseInt(sec) * 1000 + parseInt(calcMs));
  }

  renderLyrics(conta, singleElement = false) {
    const { options, times, lines, linesCounts, offset } = this;
    const container = conta || this.container
    const document = container.ownerDocument;

    if (singleElement) {
      container.style.whiteSpace = "pre-wrap";
      container.textContent = lines.map(line => Array.isArray(line) ? line.join('') : line).join('\n');
      return;
    }

    const fragment = document.createDocumentFragment();

    if (options.isAdvanced) {
      for (const i in lines) {
        const elementType = options.doAdvanced ? "div" : "p"
        const p = document.createElement(elementType);

        if (options.doAdvanced) {
          for (const element of lines[i]) {
            const litt = document.createElement("p");
            litt.textContent = element;
            p.appendChild(litt)
          }
          p.setAttribute("data-time", (times[linesCounts[i]] - offset));
        } else {
          p.textContent = lines[i]
          p.setAttribute("data-time", (times[i] - offset));
        }
        p.classList.add("lyric");
        p.setAttribute("index", i);
        fragment.appendChild(p);
      }
    } else {
      for (const i in lines) {
        const p = document.createElement("p");
        p.textContent = lines[i];
        p.classList.add("lyric");
        p.setAttribute("data-time", (times[i] - offset));
        fragment.appendChild(p);
      }
    }

    container.appendChild(fragment);
  }

  findTimeIndex(time, timestamps = this.times) {
    let left = 0, right = timestamps.length - 1, index = -1

    while (left <= right) {
      const mid = left + Math.floor((right - left) / 2)

      if (timestamps[mid] <= time) {
        index = mid
        left = mid + 1
      } else {
        right = mid - 1
      }
    }

    return index
  }

  syncLyrics() {
    const { options, times, lines, audio, offset } = this
    const { signal } = this.listenerController
    const animationType = options.animations.type
    const advancedState = options.isAdvanced && options.doAdvanced
    let currentIndex = 0
    let lastCurrentTime = 0
    let interval

    const findIndex = () => {
      const currentTime = audio.currentTime * 1000;
      const index = this.findTimeIndex(currentTime + offset)

      this.sendLyric(animationType, index, advancedState, true)

      currentIndex = index + 1
      lastCurrentTime = currentTime
    };

    const sync = () => {
      if (signal.aborted) return
      clearInterval(interval)
      findIndex()
      if (signal.aborted) return
      interval = setInterval(() => {
        let currentTime = audio.currentTime * 1000
        if (Math.abs(currentTime - lastCurrentTime) < 70) {
          if (times[currentIndex] - offset <= currentTime) {
            this.sendLyric(animationType, currentIndex, advancedState, false)
            currentIndex += 1
            lastCurrentTime = currentTime
          } else {
            lastCurrentTime = currentTime
          }
        } else {
          findIndex()
        }
      }, 10)
    };

    const stopSync = () => {
      clearInterval(interval)
      interval = null
    }

    this.start = () => sync()
    this.pause = () => stopSync()

    if (options.autoStart) {
      audio.addEventListener("play", sync, { signal })
      audio.addEventListener("pause", stopSync, { signal })
      audio.addEventListener("ended", stopSync, { signal })
    }

    audio.addEventListener("seeked", findIndex, { signal })
    if (options.autoStart && !audio.paused && !audio.ended) sync()
  }

  sendLyric(mode, lineIndex, advanced, fromFindIndex) {
    const { lines, times, container, options } = this
    if (lineIndex < 0 || lineIndex >= times.length) {
      const hadCurrent = this.gCurrentLyric !== undefined;
      if (hadCurrent) this.lastPlayedLyric = this.gCurrentLyric;
      this.gCurrentLyric = undefined;
      if (mode === "solid") container.querySelector('.lyric')?.remove();
      for (const element of container.querySelectorAll('.active, .passed')) {
        element.classList.remove('active');
        element.classList.remove('passed');
      }
      if (hadCurrent) this.callbackFunction?.();
      return;
    }
    const matched = advanced ? this.advancedMatchIndex(lineIndex) : false
    const lyricIndex = advanced ? matched[0] : lineIndex;
    const lineChanged = this.gCurrentLyric?.[2] !== lyricIndex;
    const changed = lineChanged || this.gCurrentLyric?.[1] !== times[lineIndex];
    if (!changed && !fromFindIndex) return;
    const document = container.ownerDocument;
    const solidSendType = () => {
      const prevLyric = container.querySelector(`.lyric`)
      if (prevLyric) { prevLyric.remove() }
      const element = document.createElement('p')
      element.classList.add("lyric")
      element.textContent = lines[lineIndex]
      container.appendChild(element)

      clearTimeout()
    }
    const advancedDefaultSendType = () => {
      const active = container.querySelector(`.lyric`)
      let over

      over = active ? active.getAttribute("index") : null

      if (!active || Number(over) !== matched[0]) {
        const prevLyric = container.querySelector(`.lyric`)
        if (prevLyric) { prevLyric.remove() }
        const element = document.createElement('div')
        element.classList.add("lyric")
        element.setAttribute("index", matched[0])
        for (const elc of lines[matched[0]]) {
          const litt = document.createElement("p")
          litt.textContent = elc
          element.appendChild(litt)
        }
        container.appendChild(element)
      }
      const words = container.querySelector('.lyric').children;
      for (let i = 0; i < words.length; i++) {
        words[i].classList.toggle("active", i <= matched[1]);
      }
    }

    const scrollSendType = (isAdvanced) => {
      const pervLyric = container.querySelectorAll(".active")
      for (const lyric of pervLyric) {
        lyric.classList.add("passed");
        lyric.classList.remove("active");
      };
      const lyricI = isAdvanced ? matched[0] : lineIndex;
      if (fromFindIndex) {
        const children = container.children;
        const passed = container.querySelectorAll('.passed');
        for (const psd of passed) {
          psd.classList.remove("passed");
        }
        for (let i = 0; i < lyricI; i++) {
          children[i].classList.add("passed")
        }
      }
      const index = lyricI + 1;
      container.querySelector(`.lyric:nth-child(${index})`).classList.add("active")

      if (options.animations.autoScroll && this.contaScroll) {
        this.scrollToActive(lyricI)
      }
    }
    const advancedScrollSendType = function () {
      const active = container.querySelector(`div.active`);
      let over;
      over = active ? active.getAttribute("index") : null;
      if (!active || Number(over) !== matched[0] || fromFindIndex) {
        scrollSendType(true)
      }
      const words = container.querySelector('div.active').children;
      for (let i = 0; i < words.length; i++) {
        words[i].classList.toggle("active", i <= matched[1]);
      }
    }

    if (changed) {
      if (lineChanged) this.lastPlayedLyric = this.gCurrentLyric;
      this.gCurrentLyric = [lines[lyricIndex], times[lineIndex], lyricIndex];
      this.callbackFunction?.()
    }
    if (this.listenerController.signal.aborted) return

    switch (mode) {
      case "solid":
        if (advanced) {
          advancedDefaultSendType();
        } else {
          solidSendType();
        }
        break;
      case "scroll":
        if (advanced) {
          advancedScrollSendType();
        } else {
          scrollSendType(false);
        }
        break;
    }
  }

  advancedMatchIndex(target) {
    const { linesCounts } = this

    let left = 0, right = linesCounts.length - 1, index;
    while (left <= right) {
      const mid = left + Math.floor((right - left) / 2)

      if (linesCounts[mid] <= target) {
        index = mid
        left = mid + 1
      } else {
        right = mid - 1
      }
    }
    return [index, target - linesCounts[index] - 1]
    //     [line's index, word's index (-1 = no word)]
  }

  searchLyric(time, exact, index) {
    const { times, lines, linesCounts } = this
    const { isAdvanced, doAdvanced } = this.options

    const findLyric = (time, index) => {
      const advanced = isAdvanced && doAdvanced
      const lineTimes = advanced ? linesCounts.map(i => times[i]) : times
      const i = this.findTimeIndex(time, lineTimes)
      const text = i < 0 ? undefined : advanced ? lines[i].join('') : lines[i]
      return index ? [text, i] : [text]
    }
    const findExactLyric = (time, index) => {
      const i = times.indexOf(time);
      const advanced = isAdvanced && doAdvanced;
      const indx = i < 0 ? -1 : advanced ? this.advancedMatchIndex(i)[0] : i;
      const text = indx < 0 ? undefined : advanced ? lines[indx].join('') : lines[indx];
      return index ? [text, indx] : [text]
    }

    const timeRegex = /^(?:\[(\d+):(\d{2})\.(\d+)\]|(\d+):(\d{2})\.(\d+))$/;
    const match = typeof time === "string" ? timeRegex.exec(time.trim()) : null;
    let askedTime;
    if (!(match)) {
      askedTime = typeof time === "number" ? time : typeof time === "string" && time.trim() !== "" ? Number(time) : NaN;
    } else {
      const [_, bracketedMin, bracketedSec, bracketedMs, bareMin, bareSec, bareMs] = match;
      const [min, sec, ms] = bracketedMin === undefined
        ? [bareMin, bareSec, bareMs]
        : [bracketedMin, bracketedSec, bracketedMs];
      askedTime = this.timeToMilliseconds([min, sec, ms])
    }
    if (!Number.isFinite(askedTime)) return index ? [undefined, -1] : [undefined];
    if (exact) {
      return findExactLyric(askedTime, index)
    } else {
      return findLyric(askedTime, index)
    }
  }

  searchTime(lyric, includeIndexes = false) {
    const { times, lines, linesCounts } = this
    const { isAdvanced, doAdvanced } = this.options
    const advanced = isAdvanced && doAdvanced
    const matchedTimes = [];
    const matchedTimeIndexes = [];
    for (let i = 0; i < lines.length; i++) {
      const timeIndex = advanced ? linesCounts[i] : i;
      const wanted = advanced ? lines[i].join('') : lines[i];

      if (wanted === lyric) {
        matchedTimes.push(times[timeIndex]);
        matchedTimeIndexes.push(timeIndex);
      }
    }

    return includeIndexes === true ? [matchedTimes, matchedTimeIndexes] : [matchedTimes]
  }

  getCurrent() {
    if (this.options.type === "sync") {
      return this.gCurrentLyric
    } else {
      return undefined
    }
  }

  next(dis) {
    if (this.options.type !== "sync") return undefined

    const { times, lines, linesCounts, audio, offset } = this
    const { isAdvanced, doAdvanced } = this.options
    const currentIndex = this.searchLyric(audio.currentTime * 1000 + offset, false, true)[1];
    const dist = dis ?? 1;
    if (!Number.isInteger(dist) || dist < 1) return undefined;
    if (currentIndex < lines.length - dist) {
      const index = isAdvanced && doAdvanced ? linesCounts[currentIndex + dist] : currentIndex + dist;
      const targetTime = Math.max(0, times[index] - offset);
      audio.currentTime = targetTime / 1000;
      const wanted = isAdvanced && doAdvanced ? String(lines[currentIndex + dist].join('')) : lines[currentIndex + dist]
      return [wanted, targetTime, (currentIndex + dist)];
    } else {
      return undefined
    }
  }

  previous(dis) {
    if (this.options.type !== "sync") return undefined

    const { times, lines, linesCounts, audio, offset } = this
    const { isAdvanced, doAdvanced } = this.options
    const currentIndex = this.searchLyric(audio.currentTime * 1000 + offset, false, true)[1];
    const dist = dis ?? 1;
    if (!Number.isInteger(dist) || dist < 1) return undefined;
    if (currentIndex >= dist) {
      const index = isAdvanced && doAdvanced ? linesCounts[currentIndex - dist] : currentIndex - dist;
      const targetTime = Math.max(0, times[index] - offset);
      audio.currentTime = targetTime / 1000;
      const wanted = isAdvanced && doAdvanced ? String(lines[currentIndex - dist].join('')) : lines[currentIndex - dist]
      return [wanted, targetTime, (currentIndex - dist)];
    } else {
      return undefined
    }
  }

  last() {
    if (this.options.type !== "sync") return undefined
    if (this.lastPlayedLyric === undefined || this.lastPlayedLyric === null) return undefined
    const { isAdvanced, doAdvanced } = this.options

    const index = this.lastPlayedLyric[2];
    const timeIndex = isAdvanced && doAdvanced ? this.linesCounts[index] : index;
    const targetTime = Math.max(0, this.times[timeIndex] - this.offset);
    const text = this.lines[index];
    this.audio.currentTime = targetTime / 1000;
    return [Array.isArray(text) ? text.join('') : text, targetTime, index];
  }

  goTo(placeObj) {
    if (this.options.type !== "sync" || !placeObj || typeof placeObj !== "object") return undefined

    const { times, lines, linesCounts, audio, offset } = this
    const { isAdvanced, doAdvanced } = this.options

    if (placeObj.time !== undefined && placeObj.time !== "") {
      const lyric = this.searchLyric(placeObj.time, false, true);
      if (lyric[1] < 0) return undefined;
      const index = isAdvanced && doAdvanced ? linesCounts[lyric[1]] : lyric[1];
      const targetTime = Math.max(0, times[index] - offset);
      audio.currentTime = targetTime / 1000;

      return [lyric[0], targetTime, lyric[1]]
    }

    if (placeObj.lyric !== undefined && placeObj.lyric !== "") {
      let lyricText, lyricIndex;

      if (Array.isArray(placeObj.lyric)) {
        lyricText = String(placeObj.lyric[0]);
        lyricIndex = placeObj.lyric[1] ?? 0;
      } else {
        lyricText = String(placeObj.lyric);
        lyricIndex = 0;
      }

      if (!Number.isInteger(lyricIndex) || lyricIndex < 0) return undefined;
      const linesIndexes = this.searchTime(lyricText, true)
      if (linesIndexes[1].length >= 0 && linesIndexes[1][lyricIndex] !== undefined) {
        const timeIndex = linesIndexes[1][lyricIndex];
        const targetTime = Math.max(0, times[timeIndex] - offset);
        audio.currentTime = targetTime / 1000;
        return [lyricText, targetTime, isAdvanced && doAdvanced ? this.advancedMatchIndex(timeIndex)[0] : timeIndex]
      }

      return undefined
    }

    if (placeObj.index !== undefined && placeObj.index !== "") {
      if (typeof placeObj.index !== "number" && typeof placeObj.index !== "string") return undefined;
      const numericIndex = Number(placeObj.index)
      if (!Number.isInteger(numericIndex) || numericIndex < 0 || numericIndex >= lines.length) return undefined

      const indx = isAdvanced && doAdvanced ? linesCounts[numericIndex] : numericIndex
      const targetTime = Math.max(0, times[indx] - offset);
      audio.currentTime = targetTime / 1000;
      const wanted = isAdvanced && doAdvanced ? String(lines[numericIndex].join('')) : lines[numericIndex]
      return [wanted, targetTime, numericIndex]
    }

    return undefined
  }

  getData() {
    return { "lines": this.lines, "linesCounts": this.linesCounts, "times": this.times, "metadata": this.metadata }
  }
}

export default Lyrica