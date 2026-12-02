import { Fragment } from "react";
import { cn } from "../lib/utils";
import { formatHotkeyLabel, parseHotkeyList } from "../../utils/hotkeys";

interface HotkeyKeycapsProps {
  hotkey: string;
  className?: string;
  /** Compact caps fit sidebar rows; default caps fit the first-run steps. */
  size?: "sm" | "md";
}

/** Dictation hotkeys drawn as physical keys, one cap per key or alternative. */
export default function HotkeyKeycaps({ hotkey, className, size = "md" }: HotkeyKeycapsProps) {
  const hotkeys = parseHotkeyList(hotkey);
  if (hotkeys.length === 0) return null;

  return (
    <span className={cn("inline-flex flex-wrap items-center gap-1", className)}>
      {hotkeys.map((hk, index) => (
        <Fragment key={hk}>
          {index > 0 && (
            <span className="px-0.5 text-[10px] text-foreground/40" aria-hidden="true">
              /
            </span>
          )}
          <kbd
            className={cn(
              "rounded-md border border-border/70 bg-background font-sans font-medium text-foreground/85 shadow-sm dark:border-white/10 dark:bg-surface-2",
              size === "md" ? "px-2 py-0.5 text-xs" : "px-1.5 py-px text-[11px]"
            )}
          >
            {formatHotkeyLabel(hk)}
          </kbd>
        </Fragment>
      ))}
    </span>
  );
}
