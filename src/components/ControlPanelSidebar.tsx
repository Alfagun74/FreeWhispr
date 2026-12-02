import React from "react";
import { Keyboard, Settings } from "./icons";
import { formatHotkeyLabel, parseHotkeyList } from "../utils/hotkeys";
import { useTranslation } from "react-i18next";
import { cn } from "./lib/utils";
import { useControlPanelNavItems, type ControlPanelView } from "./controlPanelNav";

export type { ControlPanelView };

const rowButtonClass =
  "group flex items-center gap-2.5 w-full h-8 px-2.5 rounded-md text-start outline-none hover:bg-foreground/4 dark:hover:bg-white/4 focus-visible:ring-1 focus-visible:ring-primary/30 transition-colors duration-150";

interface ControlPanelSidebarProps {
  activeView: ControlPanelView;
  onViewChange: (view: ControlPanelView) => void;
  onOpenSettings: () => void;
  updateAction?: React.ReactNode;
  /** Current dictation hotkey, shown as a key cap for discoverability. */
  dictationHotkey?: string;
  onOpenHotkeySettings?: () => void;
}

/** Sidebar: history, dictionary, settings. Nothing else belongs here. */
export default function ControlPanelSidebar({
  activeView,
  onViewChange,
  onOpenSettings,
  updateAction,
  dictationHotkey,
  onOpenHotkeySettings,
}: ControlPanelSidebarProps) {
  const { t } = useTranslation();
  const navItems = useControlPanelNavItems();
  const primaryHotkey = parseHotkeyList(dictationHotkey ?? "")[0];

  return (
    <div className="w-48 h-full shrink-0 flex flex-col bg-surface-window">
      <div
        className="w-full h-10 shrink-0"
        style={{ WebkitAppRegion: "drag" } as React.CSSProperties}
      />

      <nav className="flex flex-col gap-0.5 px-2 pt-2 pb-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "group relative flex items-center gap-2.5 w-full h-8 px-2.5 rounded-md outline-none transition-colors duration-150 text-start",
                "focus-visible:ring-1 focus-visible:ring-primary/30",
                isActive
                  ? "bg-primary/8 dark:bg-primary/10"
                  : "hover:bg-foreground/4 dark:hover:bg-white/4 active:bg-foreground/6"
              )}
            >
              <Icon
                size={16}
                className={cn(
                  "shrink-0 transition-colors duration-150",
                  isActive
                    ? "text-primary"
                    : "text-foreground/70 group-hover:text-foreground/90 dark:text-foreground/65 dark:group-hover:text-foreground/85"
                )}
              />
              <span
                className={cn(
                  "text-[13px] transition-colors duration-150",
                  isActive
                    ? "text-foreground font-medium"
                    : "text-foreground/90 group-hover:text-foreground dark:text-foreground/85 dark:group-hover:text-foreground"
                )}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="flex-1" />

      <div className="px-2 pb-2 space-y-0.5">
        {primaryHotkey && onOpenHotkeySettings && (
          <button
            onClick={onOpenHotkeySettings}
            title={t("sidebar.hotkeyTooltip", {
              hotkey: formatHotkeyLabel(primaryHotkey),
            })}
            aria-label={t("sidebar.hotkeyTooltip", {
              hotkey: formatHotkeyLabel(primaryHotkey),
            })}
            className={rowButtonClass}
          >
            <Keyboard
              size={16}
              className="shrink-0 text-foreground/70 group-hover:text-foreground/90 dark:text-foreground/65 dark:group-hover:text-foreground/85 transition-colors duration-150"
            />
            <kbd className="max-w-24 truncate rounded border border-border/70 bg-background px-1.5 py-px font-sans text-[11px] font-medium text-foreground/85 shadow-sm dark:border-white/10 dark:bg-surface-2">
              {formatHotkeyLabel(primaryHotkey)}
            </kbd>
            <span className="ms-auto truncate text-[10px] uppercase tracking-[0.08em] text-muted-foreground/70">
              {t("sidebar.dictation")}
            </span>
          </button>
        )}

        {updateAction && (
          <div className="px-1 pb-1" style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}>
            {updateAction}
          </div>
        )}

        <button
          onClick={onOpenSettings}
          aria-label={t("sidebar.settings")}
          className={rowButtonClass}
        >
          <Settings
            size={16}
            className="shrink-0 text-foreground/70 group-hover:text-foreground/90 dark:text-foreground/65 dark:group-hover:text-foreground/85 transition-colors duration-150"
          />
          <span className="text-[13px] text-foreground/90 group-hover:text-foreground dark:text-foreground/85 dark:group-hover:text-foreground transition-colors duration-150">
            {t("sidebar.settings")}
          </span>
        </button>
      </div>
    </div>
  );
}
