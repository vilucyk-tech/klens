import { useCallback, useEffect, useState } from "react";

/** Step-through state for a campaign journal: manual steps plus autoplay. */
export function usePlayback(length: number, intervalMs: number) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((n) => {
        if (n >= length - 1) {
          setPlaying(false);
          return n;
        }
        return n + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, length, intervalMs]);

  const go = useCallback(
    (i: number) => {
      setPlaying(false);
      setIndex(Math.max(0, Math.min(length - 1, i)));
    },
    [length],
  );

  const toggle = useCallback(() => {
    setIndex((n) => (n >= length - 1 ? 0 : n));
    setPlaying((v) => !v);
  }, [length]);

  return { index, playing, go, toggle };
}
