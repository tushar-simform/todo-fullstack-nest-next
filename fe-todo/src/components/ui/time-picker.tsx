"use client";

import { useEffect, useRef, useState } from "react";
import { CLOCK } from "@/constants";
import {
  displayTime,
  formatTime,
  from12Hour,
  parseTime,
  to12Hour,
} from "@/lib/clock-time";
import { cn } from "@/lib/cn";
import { ClockFace, type ClockMode } from "./clock-face";
import { fieldStyles } from "./text-field";
import { ClockIcon } from "./icons";

type TimePickerProps = {
  id: string;
  /** "HH:mm" (24h) or "" when unset. */
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
};

const unitButton =
  "rounded-lg px-2 py-1 text-3xl font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-primary";

export function TimePicker({ id, value, onChange, invalid }: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ClockMode>("hour");
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const { hour24, minute } = parseTime(value);
  const { hour12, isPm } = to12Hour(hour24);

  useEffect(() => {
    if (!open) return;
    popoverRef.current?.scrollIntoView({ block: "nearest" });
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function toggle() {
    if (!open) {
      setMode("hour");
      if (!value) onChange(CLOCK.defaultTime);
    }
    setOpen(!open);
  }

  const set = (next: { hour24?: number; minute?: number }) =>
    onChange(formatTime({ hour24, minute, ...next }));

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={toggle}
        className={cn(
          fieldStyles,
          "flex h-11 cursor-pointer items-center justify-between gap-2 text-left",
          !value && "text-muted/70",
          invalid && "border-danger",
        )}
      >
        <span className="truncate">{value ? displayTime(value) : CLOCK.placeholder}</span>
        <ClockIcon className="shrink-0 text-muted" />
      </button>

      {open && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label="Choose time"
          className="absolute right-0 top-full z-20 mt-2 w-64 max-w-[calc(100vw-3rem)] animate-fade-in rounded-2xl border border-border bg-surface p-4 shadow-card"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setMode("hour")}
                className={cn(unitButton, mode === "hour" ? "bg-primary/15 text-primary" : "text-foreground")}
              >
                {String(hour12).padStart(2, "0")}
              </button>
              <span className="text-3xl font-semibold" aria-hidden="true">:</span>
              <button
                type="button"
                onClick={() => setMode("minute")}
                className={cn(unitButton, mode === "minute" ? "bg-primary/15 text-primary" : "text-foreground")}
              >
                {String(minute).padStart(2, "0")}
              </button>
            </div>
            <div role="radiogroup" aria-label="AM or PM" className="flex flex-col overflow-hidden rounded-lg border border-border text-xs font-semibold">
              {([false, true] as const).map((pm) => (
                <button
                  key={String(pm)}
                  type="button"
                  role="radio"
                  aria-checked={isPm === pm}
                  onClick={() => set({ hour24: from12Hour(hour12, pm) })}
                  className={cn(
                    "px-2.5 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-primary",
                    isPm === pm ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground",
                  )}
                >
                  {pm ? "PM" : "AM"}
                </button>
              ))}
            </div>
          </div>

          <ClockFace
            mode={mode}
            value={mode === "hour" ? hour12 : minute}
            onChange={(v) =>
              mode === "hour" ? set({ hour24: from12Hour(v, isPm) }) : set({ minute: v })
            }
            onCommit={() => (mode === "hour" ? setMode("minute") : setOpen(false))}
          />
        </div>
      )}
    </div>
  );
}
