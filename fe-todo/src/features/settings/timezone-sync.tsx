"use client";

import { useEffect } from "react";
import { saveTimezoneAction } from "./actions";

export function TimezoneSync({ saved }: { saved: string }) {
  useEffect(() => {
    const current = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (current && current !== saved) void saveTimezoneAction(current);
  }, [saved]);
  return null;
}
