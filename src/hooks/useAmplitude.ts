import { useEffect, useRef, useState } from "react";
import { usePlayerStore } from "../stores/usePlayerStore";
import { amplitudeAdapter } from "../utils/AmplitudeAdapter";

type UseAmplitudeProps = {
  onPlaying?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onError?: (e: MediaError) => void;
};

export function useAmplitude(props: UseAmplitudeProps) {
  const { onPlaying, onPause, onEnded, onError } = props;
  const onPlayingRef = useRef<() => void>(onPlaying);
  const onPauseRef = useRef<() => void>(onPause);
  const onEndedRef = useRef<() => void>(onEnded);
  const onErrorRef = useRef<((e: MediaError) => void) | undefined>(onError);
  useEffect(() => {
    onPlayingRef.current = onPlaying;
    onPauseRef.current = onPause;
    onEndedRef.current = onEnded;
    onErrorRef.current = onError;
  }, [onPlaying, onPause, onEnded, onError]);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (initialized) {
      return;
    }
    const volume = usePlayerStore.getState().volume;
    if (!initialized) {
      amplitudeAdapter.initialize({
        volume: volume,
      });
      setInitialized(true);
      amplitudeAdapter.on({
        onPlaying: onPlayingRef.current,
        onPause: onPauseRef.current,
        onEnded: onEndedRef.current,
        onError: onErrorRef.current,
      });
    }
    return () => {
      amplitudeAdapter.off();
    };
  }, [initialized]);

  return {
    initialized,
  };
}
