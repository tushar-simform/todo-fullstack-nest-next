import { Suspense } from "react";
import { cn } from "@/lib/cn";
import { HeaderActions } from "./header-actions";
import { LogoLink, LogoLinkFallback } from "./logo-link";

type HeaderProps = { size?: "narrow" | "wide" };

export function Header({ size = "narrow" }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div
        className={cn(
          "mx-auto flex h-16 items-center justify-between px-4",
          size === "wide" ? "max-w-5xl" : "max-w-2xl",
        )}
      >
        <Suspense fallback={<LogoLinkFallback />}>
          <LogoLink />
        </Suspense>
        <div className="ml-auto" />
        <Suspense fallback={<div className="h-9 w-28" />}>
          <HeaderActions />
        </Suspense>
      </div>
    </header>
  );
}
