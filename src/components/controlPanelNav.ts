import type React from "react";
import { useTranslation } from "react-i18next";
import { Home, BookOpen } from "./icons";

/** FreeWhispr has two views; settings opens as a modal from the sidebar. */
export type ControlPanelView = "history" | "dictionary";

export interface ControlPanelNavItem {
  id: ControlPanelView;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

/**
 * Single source of truth for main-window navigation. The sidebar renders these
 * rows and the top bar shows the active item's label as the page title.
 */
export function useControlPanelNavItems(): ControlPanelNavItem[] {
  const { t } = useTranslation();

  return [
    { id: "history", label: t("sidebar.history"), icon: Home },
    { id: "dictionary", label: t("sidebar.dictionary"), icon: BookOpen },
  ];
}
