import { useState, useEffect, useCallback, useRef } from "react";

interface UseBehaviorTrackingProps {
  onTabSwitch?: () => void;
  onFullscreenExit?: () => void;
  enabled?: boolean;
}

interface BehaviorTrackingState {
  tabSwitchCount: number;
  fullscreenExitCount: number;
  isFullscreen: boolean;
}

export function useBehaviorTracking({
  onTabSwitch,
  onFullscreenExit,
  enabled = true,
}: UseBehaviorTrackingProps = {}) {
  const [state, setState] = useState<BehaviorTrackingState>({
    tabSwitchCount: 0,
    fullscreenExitCount: 0,
    isFullscreen: false,
  });

  const wasFullscreen = useRef(false);

  const enterFullscreen = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen();
      setState((prev) => ({ ...prev, isFullscreen: true }));
      wasFullscreen.current = true;
    } catch (error) {
      console.log("[Akij iBos] Fullscreen request failed:", error);
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.log("[Akij iBos] Exit fullscreen failed:", error);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setState((prev) => {
          const newCount = prev.tabSwitchCount + 1;
          onTabSwitch?.();
          return { ...prev, tabSwitchCount: newCount };
        });
      }
    };

    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!document.fullscreenElement;
      
      setState((prev) => {
        // Only count as exit if we were previously in fullscreen and now we're not
        if (wasFullscreen.current && !isCurrentlyFullscreen) {
          onFullscreenExit?.();
          wasFullscreen.current = false;
          return {
            ...prev,
            isFullscreen: false,
            fullscreenExitCount: prev.fullscreenExitCount + 1,
          };
        }
        
        if (isCurrentlyFullscreen) {
          wasFullscreen.current = true;
        }
        
        return { ...prev, isFullscreen: isCurrentlyFullscreen };
      });
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [enabled, onTabSwitch, onFullscreenExit]);

  return {
    ...state,
    enterFullscreen,
    exitFullscreen,
  };
}
