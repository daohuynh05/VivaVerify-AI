"use client";

import * as React from "react";
import type { AntiCheatFlag } from "@/types";

export function useAntiCheat(active: boolean) {
  const [tabSwitches, setTabSwitches] = React.useState(0);
  const flagsRef = React.useRef<AntiCheatFlag[]>([]);

  React.useEffect(() => {
    if (!active) return;
    const onVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches((prev) => prev + 1);
        flagsRef.current = [
          ...flagsRef.current,
          {
            type: "tab_switch",
            detail: "Sinh viên rời khỏi tab phòng thi trong lúc đang vấn đáp",
            severity: "high",
          },
        ];
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [active]);

  const consumeFlags = React.useCallback((): AntiCheatFlag[] => {
    const current = [...flagsRef.current];
    flagsRef.current = [];
    return current;
  }, []);

  const reset = React.useCallback(() => {
    setTabSwitches(0);
    flagsRef.current = [];
  }, []);

  return { tabSwitches, consumeFlags, reset };
}
