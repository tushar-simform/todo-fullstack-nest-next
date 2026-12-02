"use client";

import type { ComponentProps, MouseEvent } from "react";
import { cn } from "@/lib/cn";
import { TextField } from "./text-field";

type PickerFieldProps = Omit<ComponentProps<typeof TextField>, "type"> & {
  type: "date" | "time";
};

// Native date/time inputs only open their picker from the small icon by
// default; showPicker() lets a click anywhere on the field open it.
export function PickerField({ onClick, className, ...props }: PickerFieldProps) {
  function handleClick(event: MouseEvent<HTMLInputElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    try {
      event.currentTarget.showPicker();
    } catch {
      // Unsupported browser or picker already open: native behavior remains.
    }
  }

  return (
    <TextField
      className={cn("cursor-pointer", className)}
      onClick={handleClick}
      {...props}
    />
  );
}
