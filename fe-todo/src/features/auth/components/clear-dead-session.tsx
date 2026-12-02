"use client";

import { useEffect, useRef } from "react";
import { clearDeadSessionAction } from "../actions";

/** Removes the dead cookie after an expired session so the header stops showing signed-in state. */
export function ClearDeadSession() {
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    void clearDeadSessionAction();
  }, []);

  return null;
}
