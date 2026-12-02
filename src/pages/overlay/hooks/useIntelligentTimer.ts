import { useCallback, useEffect, useRef } from "react";

const useIntelligentTimer = () => {
  const timeoutRef = useRef<NodeJS.Timeout>(null);
  const endRef = useRef<number>(null);

  const start = useCallback((callback: () => void, time: number) => {
    // If the requested time is less than the current time, do nothing
    const newEnd = Date.now() + time;
    if (endRef.current && newEnd < endRef.current) return;

    // If there's a timer, clear it
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    // Start the new timer
    endRef.current = newEnd;
    timeoutRef.current = setTimeout(() => {
      callback();
      endRef.current = null;
    }, time);
  }, []);

  const stop = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    endRef.current = null;
  }, []);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  return [start, stop] as [typeof start, typeof stop];
};

export default useIntelligentTimer;
