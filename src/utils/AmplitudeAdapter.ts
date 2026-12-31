import Amplitude, { type AmplitudeConfig, type Song } from "amplitudejs";

class AmplitudeAdapter {
  playNow(song: Song) {
    // Amplitude.playNow(song);
    return new Promise((resolve, reject) => {
      const audio = Amplitude.getAudio();
      if (!audio) {
        reject(new Error("Audio not found"));
        return;
      }
      const cleanup = () => {
        audio.removeEventListener("playing", onPlaying);
        audio.removeEventListener("error", onError);
      };

      const onPlaying = () => {
        cleanup();
        resolve(audio);
      };

      const onError = () => {
        cleanup();

        reject(audio.error);
      };

      audio.addEventListener("playing", onPlaying, { once: true });
      audio.addEventListener("error", onError, { once: true });

      try {
        Amplitude.playNow(song);
      } catch (error) {
        cleanup();
        reject(error);
      }
    });
  }

  pause() {
    Amplitude.pause();
  }

  play() {
    Amplitude.play();
  }

  setVolume(volume: number) {
    Amplitude.getAudio().volume = volume;
  }

  initialize(params: AmplitudeConfig) {
    Amplitude.init({
      ...params,
      songs: [],
      volume_increment: 10,
      volume_decrement: 10,
      continue_next: false,
      delay: 0,
    });
  }
  setSongPlayedPercentage(percentage: number) {
    Amplitude.setSongPlayedPercentage(percentage);
  }

  getAudio() {
    return Amplitude.getAudio();
  }

  private onPlayListener: ((e: Event) => void) | null = null;
  private onPauseListener: ((e: Event) => void) | null = null;
  private onEndedListener: ((e: Event) => void) | null = null;
  private onPlayingListener: ((e: Event) => void) | null = null;
  private onWaitingListener: ((e: Event) => void) | null = null;
  private onErrorListener: ((e: ErrorEvent) => void) | null = null;

  on(params: {
    onPlay?: () => void;
    onPause?: () => void;
    onEnded?: () => void;
    onPlaying?: () => void;
    onWaiting?: () => void;
    onError?: (e: MediaError) => void;
  }) {
    const { onPlay, onPause, onEnded, onPlaying, onWaiting, onError } = params;
    const audio = this.getAudio();
    if (!audio) {
      return;
    }
    this.onPlayListener = () => {
      onPlay?.();
    };
    this.onPauseListener = () => {
      onPause?.();
    };
    this.onEndedListener = () => {
      // Amplitude 会先用定时器停止旧音频，等它执行后再开始下一首。
      if (onEnded) setTimeout(onEnded, 0);
    };
    this.onPlayingListener = () => {
      onPlaying?.();
    };
    this.onWaitingListener = () => {
      onWaiting?.();
    };
    this.onWaitingListener = () => {
      onWaiting?.();
    };
    this.onErrorListener = () => {
      onError?.(audio.error as MediaError);
    };
    audio.addEventListener("play", this.onPlayListener);

    audio.addEventListener("pause", this.onPauseListener);

    audio.addEventListener("ended", this.onEndedListener);

    audio.addEventListener("playing", this.onPlayingListener);

    audio.addEventListener("waiting", this.onWaitingListener);
    audio.addEventListener("error", this.onErrorListener);
  }
  off() {
    const audio = this.getAudio();
    if (!audio) {
      return;
    }
    if (this.onPlayListener) {
      audio.removeEventListener("play", this.onPlayListener);
    }
    if (this.onPauseListener) {
      audio.removeEventListener("pause", this.onPauseListener);
    }
    if (this.onEndedListener) {
      audio.removeEventListener("ended", this.onEndedListener);
    }
    if (this.onPlayingListener) {
      audio.removeEventListener("playing", this.onPlayingListener);
    }
    if (this.onWaitingListener) {
      audio.removeEventListener("waiting", this.onWaitingListener);
    }
    if (this.onErrorListener) {
      audio.removeEventListener("error", this.onErrorListener);
    }
  }
}

export const amplitudeAdapter = new AmplitudeAdapter();
