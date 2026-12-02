import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Sliders, Mic, Brain, Keyboard, Shield, Wrench } from "./icons";
import SidebarModal, { type SidebarItem } from "./ui/SidebarModal";
import SettingsPage from "./SettingsPage";
import {
  buildSettingsNav,
  resolveSettingsSection,
  LEGACY_SUB_TAB,
  type SettingsSectionType,
} from "../lib/settingsNav";

export type { SettingsSectionType };

// FreeWhispr ships one flat settings list, so the icon map covers those six pages.
// Keyed by string so a trimmed SettingsSectionType union never breaks the icon map.
const SECTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  general: Sliders,
  hotkeys: Keyboard,
  speechToText: Mic,
  llms: Brain,
  privacyData: Shield,
  system: Wrench,
};

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSection?: string;
}

export default function SettingsModal({
  open,
  onOpenChange,
  initialSection,
}: SettingsModalProps): React.ReactElement {
  const { t } = useTranslation();
  const nav = useMemo(
    () => buildSettingsNav({ isSignedIn: false, hasWorkspace: false, canManageSettings: false }),
    []
  );

  const sidebarItems: SidebarItem<SettingsSectionType>[] = useMemo(
    () =>
      nav.map(({ id, group }) => ({
        id,
        label: t(`settingsModal.sections.${id}.label`),
        icon: SECTION_ICONS[id],
        description: t(`settingsModal.sections.${id}.description`),
        group: t(`settingsModal.groups.${group}`),
      })),
    [nav, t]
  );

  const [activeSection, setActiveSection] = useState<SettingsSectionType>(() =>
    resolveSettingsSection(initialSection, nav)
  );
  const [initialSubTab, setInitialSubTab] = useState<string | undefined>(() =>
    initialSection ? LEGACY_SUB_TAB[initialSection] : undefined
  );
  const [prevOpen, setPrevOpen] = useState(open);

  if (open && !prevOpen && initialSection) {
    setPrevOpen(open);
    setActiveSection(resolveSettingsSection(initialSection, nav));
    setInitialSubTab(LEGACY_SUB_TAB[initialSection]);
  } else if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open) setInitialSubTab(undefined);
  }

  const handleSectionChange = (section: SettingsSectionType, subTab?: string): void => {
    setActiveSection(section);
    setInitialSubTab(subTab);
  };

  return (
    <SidebarModal<SettingsSectionType>
      open={open}
      onOpenChange={onOpenChange}
      title={t("settingsModal.title")}
      sidebarItems={sidebarItems}
      activeSection={activeSection}
      onSectionChange={handleSectionChange}
    >
      <SettingsPage
        activeSection={activeSection}
        onNavigateToSection={handleSectionChange}
        initialSubTab={initialSubTab}
      />
    </SidebarModal>
  );
}
