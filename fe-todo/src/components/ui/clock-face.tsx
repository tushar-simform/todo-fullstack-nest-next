"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { CLOCK } from "@/constants";
import { angleFromPoint } from "@/lib/clock-time";
import { cn } from "@/lib/cn";

export type ClockMode = "hour" | "minute";

type ClockFaceProps = {
  mode: ClockMode;
  /** 1-12 in hour mode, 0-59 in minute mode. */
  value: number;
  onChange: (value: number) => void;
  /** Called when a pointer selection ends (used to move hours -> minutes). */
  onCommit: () => void;
};

const c = CLOCK.size / 2;

function polar(angleDeg: number, radius: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: c + radius * Math.sin(rad), y: c - radius * Math.cos(rad) };
}

export function ClockFace({ mode, value, onChange, onCommit }: ClockFaceProps) {
  const hourMode = mode === "hour";
  const step = hourMode ? CLOCK.hourStepDegrees : CLOCK.minuteStepDegrees;
  const count = hourMode ? 12 : 60;
  const labels = hourMode
    ? Array.from({ length: 12 }, (_, i) => i + 1)
    : Array.from({ length: 12 }, (_, i) => i * CLOCK.minuteLabelStep);

  const handAngle = (hourMode ? value % 12 : value) * step;
  const tip = polar(handAngle, CLOCK.handRadius);
  const onLabel = hourMode || value % CLOCK.minuteLabelStep === 0;

  function select(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = CLOCK.size / rect.width;
    const dx = (event.clientX - rect.left) * scale - c;
    const dy = (event.clientY - rect.top) * scale - c;
    const index = Math.round(angleFromPoint(dx, dy) / step) % count;
    onChange(hourMode ? index || 12 : index);
  }

  function onKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    const delta =
      event.key === "ArrowUp" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowDown" || event.key === "ArrowLeft"
          ? -1
          : 0;
    if (!delta) return;
    event.preventDefault();
    const next = hourMode ? ((value - 1 + delta + 12) % 12) + 1 : (value + delta + 60) % 60;
    onChange(next);
  }

  return (
    <svg
      viewBox={`0 0 ${CLOCK.size} ${CLOCK.size}`}
      role="slider"
      tabIndex={0}
      aria-label={hourMode ? "Hour" : "Minute"}
      aria-valuemin={hourMode ? 1 : 0}
      aria-valuemax={hourMode ? 12 : 59}
      aria-valuenow={value}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        select(e);
      }}
      onPointerMove={(e) => e.buttons === 1 && select(e)}
      onPointerUp={onCommit}
      onKeyDown={onKeyDown}
      className="mx-auto w-full max-w-[220px] cursor-pointer touch-none select-none rounded-full outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
    >
      <circle cx={c} cy={c} r={c} className="fill-surface-muted" />
      <line
        x1={c}
        y1={c}
        x2={tip.x}
        y2={tip.y}
        strokeWidth={2}
        className="stroke-primary"
      />
      <circle cx={c} cy={c} r={3} className="fill-primary" />
      <circle cx={tip.x} cy={tip.y} r={CLOCK.knobRadius} className="fill-primary" />
      {!onLabel && <circle cx={tip.x} cy={tip.y} r={2.5} className="fill-primary-foreground" />}
      {labels.map((label, i) => {
        const p = polar(
          (hourMode ? label * CLOCK.hourStepDegrees : i * CLOCK.minuteLabelStep * CLOCK.minuteStepDegrees),
          CLOCK.numberRadius,
        );
        const selected = hourMode ? label === value : label === value && onLabel;
        return (
          <text
            key={label}
            x={p.x}
            y={p.y}
            textAnchor="middle"
            dominantBaseline="central"
            className={cn(
              "pointer-events-none text-[15px] font-medium",
              selected ? "fill-primary-foreground" : "fill-foreground",
            )}
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
}
