import React from "react";
import { useTranslation } from "react-i18next";
import { PanelLeftClose } from "./icons";
import WindowControls from "./WindowControls";
import { cn } from "./lib/utils";
import { getCachedPlatform } from "../utils/platform";

const platform = getCachedPlatform();

// Controls inside the drag region must opt out or the click starts a window drag.
const noDragStyle = { WebkitAppRegion: "no-drag" } as React.CSSProperties;

const toggleIconClass =
  "text-foreground/60 group-hover:text-foreground/75 dark:text-foreground/50 dark:group-hover:text-foreground/65 transition-colors duration-150 rtl:scale-x-[-1]";

interface ControlPanelTopBarProps {
  title: string;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onToggleMouseEnter?: () => void;
  onToggleMouseLeave?: () => void;
  /** Global actions, right of the title. */
  actions?: React.ReactNode;
}

export default function ControlPanelTopBar({
  title,
  sidebarCollapsed,
  onToggleSidebar,
  onToggleMouseEnter,
  onToggleMouseLeave,
  actions,
}: ControlPanelTopBarProps) {
  const { t } = useTranslation();
  // With the sidebar out of the way the container's start edge sits under the
  // macOS traffic lights, so the leading controls shift past them.
  const clearTrafficLights = platform === "darwin" && sidebarCollapsed;

  return (
    <header
      className={cn(
        // The trailing column never shrinks past its actions and window controls.
        "grid h-12 shrink-0 grid-cols-[minmax(0,1fr)_max-content] items-center gap-4 border-b border-border px-3 dark:border-white/10",
        // Eased with the sidebar spacer so the toggle glides instead of jumping when the
        // clearance switches; a jump would drag it back under the cursor and re-trigger peek.
        "transition-[padding] duration-300 ease-out",
        clearTrafficLights && "ltr:ps-[76px]"
      )}
      style={{ WebkitAppRegion: "drag" } as React.CSSProperties}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleSidebar}
          onMouseEnter={onToggleMouseEnter}
          onMouseLeave={onToggleMouseLeave}
          aria-label={sidebarCollapsed ? t("sidebar.expand") : t("sidebar.collapse")}
          data-no-window-drag=""
          style={noDragStyle}
          // z-40 keeps the toggle above the peeking sidebar (z-30) so the panel slides in
          // underneath it and the button stays clickable while collapsed.
          className="group relative z-40 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg outline-none transition-colors duration-150 hover:bg-foreground/5 focus-visible:ring-1 focus-visible:ring-primary/30 dark:hover:bg-white/5"
        >
          <PanelLeftClose size={16} className={toggleIconClass} />
        </button>
        {/* Global h1 styles are display-sized; this is chrome, so pin it down. */}
        <h1 className="truncate text-sm! font-medium! leading-none! tracking-normal! text-foreground">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {actions && (
          <div
            data-no-window-drag=""
            style={noDragStyle}
            // macOS keeps no window controls here, so the actions take the far
            // end; elsewhere they sit beside the window controls.
            className={cn("flex items-center", platform === "darwin" && "ms-auto")}
          >
            {actions}
          </div>
        )}
        {platform !== "darwin" && (
          <div data-no-window-drag="" style={noDragStyle} className="ms-auto">
            <WindowControls />
          </div>
        )}
      </div>
    </header>
  );
}
