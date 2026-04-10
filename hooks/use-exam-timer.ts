import { useState, useEffect, useCallback, useRef } from "react";

interface UseExamTimerProps {
  durationMinutes: number;
  startedAt?: string;
  onTimeUp: () => void;
}

export function useExamTimer({
  durationMinutes,
  startedAt,
  onTimeUp,
}: UseExamTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isRunning, setIsRunning] = useState(false);
  const hasCalledTimeUp = useRef(false);

  const calculateTimeRemaining = useCallback(() => {
    if (!startedAt) {
      return durationMinutes * 60;
    }

    const startTime = new Date(startedAt).getTime();
    const now = Date.now();
    const elapsedSeconds = Math.floor((now - startTime) / 1000);
    const totalSeconds = durationMinutes * 60;
    const remaining = totalSeconds - elapsedSeconds;

    return Math.max(0, remaining);
  }, [durationMinutes, startedAt]);

  useEffect(() => {
    const remaining = calculateTimeRemaining();
    setTimeRemaining(remaining);
    setIsRunning(remaining > 0);
    hasCalledTimeUp.current = false;
  }, [calculateTimeRemaining]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        const newTime = prev - 1;
        if (newTime <= 0) {
          setIsRunning(false);
          if (!hasCalledTimeUp.current) {
            hasCalledTimeUp.current = true;
            onTimeUp();
          }
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, onTimeUp]);

  const formatTime = useCallback((seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }

    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }, []);

  return {
    timeRemaining,
    formattedTime: formatTime(timeRemaining),
    isRunning,
    isWarning: timeRemaining <= 300 && timeRemaining > 60, // 5 minutes warning
    isCritical: timeRemaining <= 60, // 1 minute critical
  };
}
