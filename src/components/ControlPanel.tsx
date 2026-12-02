import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "./ui/button";
import { Download, RefreshCw, Loader2 } from "./icons";
import { ConfirmDialog, AlertDialog } from "./ui/dialog";
import { useDialogs } from "../hooks/useDialogs";
import { useHotkey } from "../hooks/useHotkey";
import { useToast } from "./ui/useToast";
import { useUpdater } from "../hooks/useUpdater";
import { updatePolicyMessageKey } from "../utils/updatePolicyMessage";
import { useCollapsibleSidebar } from "../hooks/useCollapsibleSidebar";
import {
  useTranscriptions,
  useShowDiscarded,
  initializeTranscriptions,
  removeTranscription as removeFromStore,
  updateTranscription as updateInStore,
  clearTranscriptions as clearStore,
} from "../stores/transcriptionStore";
import { getSettings } from "../stores/settingsStore";
import {
  getEffectiveDictionaryWords,
  getKeytermDictionaryWords,
  limitBatchKeyterms,
} from "../utils/snippets";
import { RequiredModelsBanner } from "./RequiredModelsBanner";
import { providerErrorToastProps } from "../utils/describeProviderError";
import ControlPanelSidebar from "./ControlPanelSidebar";
import ControlPanelTopBar from "./ControlPanelTopBar";
import { useControlPanelNavItems, type ControlPanelView } from "./controlPanelNav";
import HistoryView from "./HistoryView";

const SettingsModal = React.lazy(() => import("./SettingsModal"));
const PersonalDictionaryView = React.lazy(() => import("./PersonalDictionaryView"));

const SIDEBAR_WIDTH_PX = 192;

interface ControlPanelProps {
  /** Open the settings modal at this section on mount (e.g. after onboarding). */
  initialSettingsSection?: string;
}

/**
 * The whole main window: history and dictionary in the frame, settings on top.
 * FreeWhispr has no notes, chats, meetings, workspaces or plans to show here.
 */
export default function ControlPanel({ initialSettingsSection }: ControlPanelProps = {}) {
  const { t } = useTranslation();
  const history = useTranscriptions();
  const showDiscarded = useShowDiscarded();
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<ControlPanelView>("history");
  const [showSettings, setShowSettings] = useState(!!initialSettingsSection);
  const [settingsSection, setSettingsSection] = useState<string | undefined>(
    initialSettingsSection
  );
  const [settingsRequest, setSettingsRequest] = useState(0);

  const { hotkey } = useHotkey();
  const { toast } = useToast();
  const {
    confirmDialog,
    alertDialog,
    showConfirmDialog,
    showAlertDialog,
    hideConfirmDialog,
    hideAlertDialog,
  } = useDialogs();
  const { collapsed, peek, toggle, showPeek, hidePeek, leaveToggle } = useCollapsibleSidebar();
  const {
    status: updateStatus,
    downloadProgress,
    isDownloading,
    isInstalling,
    installUpdate,
  } = useUpdater();
  const navItems = useControlPanelNavItems();
  const updateReadyToastShown = useRef(false);

  const loadTranscriptions = useCallback(async (includeDiscarded: boolean) => {
    try {
      await initializeTranscriptions(50, includeDiscarded);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTranscriptions(showDiscarded);
  }, [loadTranscriptions, showDiscarded]);

  // Cmd/Ctrl+, opens settings, as the app menu says.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const mod = window.electronAPI?.getPlatform?.() === "darwin" ? event.metaKey : event.ctrlKey;
      if (mod && event.key === ",") {
        event.preventDefault();
        setShowSettings(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (updateStatus.updateDownloaded && !isDownloading) {
      if (!updateReadyToastShown.current) {
        updateReadyToastShown.current = true;
        toast({
          title: t("controlPanel.update.readyTitle"),
          description: t("controlPanel.update.readyDescription"),
          variant: "success",
        });
      }
    } else {
      updateReadyToastShown.current = false;
    }
  }, [updateStatus.updateDownloaded, isDownloading, toast, t]);

  // A named section waits in main; a bare request (app-menu Cmd+,) keeps an open modal where it is.
  useEffect(() => {
    const drain = async (showAnyway: boolean) => {
      const section = await window.electronAPI?.getPendingSettingsSection?.();
      if (section) {
        setSettingsSection(section);
        setSettingsRequest((count) => count + 1);
      }
      if (section || showAnyway) setShowSettings(true);
    };
    void drain(false);
    const cleanup = window.electronAPI?.onShowSettings?.(() => drain(true));
    return () => cleanup?.();
  }, []);

  // When accessibility is missing on macOS, open the permissions settings page.
  useEffect(() => {
    const cleanup = window.electronAPI?.onAccessibilityMissing?.(() => {
      setSettingsSection("privacyData");
      setShowSettings(true);
      toast({
        title: t("controlPanel.accessibilityMissing.title"),
        description: t("controlPanel.accessibilityMissing.description"),
        duration: 10000,
      });
    });
    return () => cleanup?.();
  }, [toast, t]);

  const copyToClipboard = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        toast({
          title: t("controlPanel.history.copiedTitle"),
          description: t("controlPanel.history.copiedDescription"),
          variant: "success",
          duration: 2000,
        });
      } catch {
        toast({
          title: t("controlPanel.history.couldNotCopyTitle"),
          description: t("controlPanel.history.couldNotCopyDescription"),
          variant: "destructive",
        });
      }
    },
    [toast, t]
  );

  const deleteTranscription = useCallback(
    async (id: number) => {
      showConfirmDialog({
        title: t("controlPanel.history.deleteTitle"),
        description: t("controlPanel.history.deleteDescription"),
        onConfirm: async () => {
          try {
            const result = await window.electronAPI.deleteTranscription(id);
            if (result.success) {
              removeFromStore(id);
            } else {
              showAlertDialog({
                title: t("controlPanel.history.couldNotDeleteTitle"),
                description: t("controlPanel.history.couldNotDeleteDescription"),
              });
            }
          } catch {
            showAlertDialog({
              title: t("controlPanel.history.couldNotDeleteTitle"),
              description: t("controlPanel.history.couldNotDeleteDescriptionGeneric"),
            });
          }
        },
        variant: "destructive",
      });
    },
    [showConfirmDialog, showAlertDialog, t]
  );

  const clearAllTranscriptions = useCallback(() => {
    showConfirmDialog({
      title: t("controlPanel.history.clearAllTitle"),
      description: t("controlPanel.history.clearAllDescriptionDevice"),
      onConfirm: async () => {
        try {
          const result = await window.electronAPI.clearTranscriptions();
          if (result.success) {
            clearStore();
            toast({
              title: t("controlPanel.history.clearAllSuccess"),
              variant: "success",
              duration: 2000,
            });
          } else {
            showAlertDialog({
              title: t("controlPanel.history.clearAllErrorTitle"),
              description: t("controlPanel.history.clearAllErrorDescription"),
            });
          }
        } catch {
          showAlertDialog({
            title: t("controlPanel.history.clearAllErrorTitle"),
            description: t("controlPanel.history.clearAllErrorDescription"),
          });
        }
      },
      variant: "destructive",
    });
  }, [showConfirmDialog, showAlertDialog, toast, t]);

  const showAudioInFolder = useCallback(
    async (id: number) => {
      try {
        const result = await window.electronAPI.showAudioInFolder(id);
        if (!result?.success) {
          toast({ title: t("controlPanel.history.audioNotFound"), variant: "destructive" });
        }
      } catch {
        toast({ title: t("controlPanel.history.audioNotFound"), variant: "destructive" });
      }
    },
    [toast, t]
  );

  /**
   * Re-runs the selected transcription route over the stored audio. No cleanup
   * pass, no translation: the row gets what the provider returns.
   */
  const retryTranscription = useCallback(
    async (id: number, options?: { isRecover?: boolean }) => {
      try {
        const s = getSettings();
        const result = await window.electronAPI.retryTranscription(id, {
          useLocalWhisper: s.useLocalWhisper,
          localTranscriptionProvider: s.localTranscriptionProvider,
          cloudTranscriptionMode: s.cloudTranscriptionMode,
          cloudTranscriptionProvider: s.cloudTranscriptionProvider,
          cloudTranscriptionModel: s.cloudTranscriptionModel,
          cloudTranscriptionBaseUrl: s.cloudTranscriptionBaseUrl,
          sarvamMode: s.sarvamMode,
          cortiEnvironment: s.cortiEnvironment,
          cortiTenant: s.cortiTenant,
          parakeetModel: s.parakeetModel,
          cohereModel: s.cohereModel,
          whisperModel: s.whisperModel,
          preferredLanguage: s.preferredLanguage,
          keyterms:
            s.cloudTranscriptionProvider === "sarvam"
              ? getEffectiveDictionaryWords(s)
              : limitBatchKeyterms(getKeytermDictionaryWords(s)),
          transcriptionMode: s.transcriptionMode,
          remoteTranscriptionType: s.remoteTranscriptionType,
          remoteTranscriptionUrl: s.remoteTranscriptionUrl,
          remoteTranscriptionModel: s.remoteTranscriptionModel,
        });
        if (result.success && result.transcription) {
          updateInStore(result.transcription);
          toast({
            title: t(
              options?.isRecover
                ? "controlPanel.history.discarded.recovered"
                : "controlPanel.history.retrySuccess"
            ),
            ...(result.warning
              ? { description: t("hooks.audioRecording.partialTranscription.description") }
              : {}),
          });
        } else {
          toast({
            title: t("controlPanel.history.retryError"),
            ...(result.error
              ? providerErrorToastProps({ ...result, message: result.error }, t)
              : { variant: "destructive" }),
          });
        }
      } catch {
        toast({ title: t("controlPanel.history.retryError"), variant: "destructive" });
      }
    },
    [toast, t]
  );

  const toggleShowDiscarded = useCallback(() => {
    void loadTranscriptions(!showDiscarded);
  }, [loadTranscriptions, showDiscarded]);

  const handleUpdateClick = async () => {
    if (updateStatus.updateDownloaded) {
      showConfirmDialog({
        title: t("controlPanel.update.installTitle"),
        description: t("controlPanel.update.installDescription"),
        onConfirm: async () => {
          try {
            await installUpdate();
          } catch (error) {
            const policyMessage = updatePolicyMessageKey(error);
            if (policyMessage) {
              toast({ title: t(policyMessage) });
              return;
            }
            toast({
              title: t("controlPanel.update.couldNotInstallTitle"),
              description: t("controlPanel.update.couldNotInstallDescription"),
              variant: "destructive",
            });
          }
        },
      });
    } else if (updateStatus.updateAvailable && !isDownloading) {
      // Unsigned builds install updates by hand. The in-app updater cannot
      // replace an unsigned Windows build reliably, so the banner opens the
      // release page instead of downloading and failing.
      try {
        await window.electronAPI?.openExternal?.(
          "https://github.com/Alfagun74/FreeWhispr/releases/latest"
        );
        toast({
          title: t("controlPanel.update.manualTitle"),
          description: t("controlPanel.update.manualDescription"),
          duration: 6000,
        });
      } catch {
        toast({
          title: t("controlPanel.update.couldNotDownloadTitle"),
          description: t("controlPanel.update.couldNotDownloadDescription"),
          variant: "destructive",
        });
      }
    }
  };

  const updateAction = useMemo(() => {
    const showsUpdate =
      !updateStatus.isDevelopment &&
      (updateStatus.updateAvailable || updateStatus.updateDownloaded || isDownloading || isInstalling);
    if (!showsUpdate) return undefined;

    let content: React.ReactNode;
    if (isInstalling) {
      content = (
        <>
          <Loader2 size={14} className="animate-spin" />
          <span>{t("controlPanel.update.installing")}</span>
        </>
      );
    } else if (isDownloading) {
      content = (
        <>
          <Loader2 size={14} className="animate-spin" />
          <span>{Math.round(downloadProgress)}%</span>
        </>
      );
    } else if (updateStatus.updateDownloaded) {
      content = (
        <>
          <RefreshCw size={14} />
          <span>{t("controlPanel.update.installButton")}</span>
        </>
      );
    } else {
      content = (
        <>
          <Download size={14} />
          <span>{t("controlPanel.update.availableButton")}</span>
        </>
      );
    }

    return (
      <Button
        variant={updateStatus.updateDownloaded ? "default" : "outline"}
        size="sm"
        onClick={handleUpdateClick}
        disabled={isInstalling || isDownloading}
        className="gap-1.5 text-xs w-full h-7"
      >
        {content}
      </Button>
    );
  }, [
    updateStatus.updateAvailable,
    updateStatus.updateDownloaded,
    updateStatus.isDevelopment,
    isDownloading,
    isInstalling,
    downloadProgress,
    t,
  ]);

  const openSettings = useCallback((section?: string) => {
    setSettingsSection(section);
    setShowSettings(true);
  }, []);

  return (
    <div className="h-screen bg-surface-window flex flex-col">
      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={hideConfirmDialog}
        title={confirmDialog.title}
        description={confirmDialog.description}
        onConfirm={confirmDialog.onConfirm}
        variant={confirmDialog.variant}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
      />
      <AlertDialog
        open={alertDialog.open}
        onOpenChange={hideAlertDialog}
        title={alertDialog.title}
        description={alertDialog.description}
        onOk={() => {}}
      />

      {showSettings && (
        <Suspense fallback={null}>
          <SettingsModal
            // SettingsModal reads initialSection only on open, so a named request remounts it.
            key={`${settingsSection ?? "default"}-${settingsRequest}`}
            open={showSettings}
            onOpenChange={(open) => {
              setShowSettings(open);
              if (!open) setSettingsSection(undefined);
            }}
            initialSection={settingsSection}
          />
        </Suspense>
      )}

      <div className="flex flex-1 overflow-hidden relative">
        <div
          className="shrink-0 transition-[width] duration-300 ease-out"
          style={{ width: collapsed ? 0 : SIDEBAR_WIDTH_PX }}
        />
        <div
          className={`absolute inset-y-0 start-0 z-30 transition-transform duration-300 ease-out ${
            !collapsed || peek ? "translate-x-0" : "ltr:-translate-x-full rtl:translate-x-full"
          }${
            collapsed && peek
              ? " shadow-[10px_0_40px_-18px_rgba(0,0,0,0.2)] rtl:shadow-[-10px_0_40px_-18px_rgba(0,0,0,0.2)]"
              : ""
          }`}
          onMouseEnter={collapsed ? showPeek : undefined}
          onMouseLeave={collapsed ? hidePeek : undefined}
        >
          <ControlPanelSidebar
            activeView={activeView}
            onViewChange={setActiveView}
            onOpenSettings={() => openSettings()}
            dictationHotkey={hotkey}
            onOpenHotkeySettings={() => openSettings("hotkeys")}
            updateAction={updateAction}
          />
        </div>
        <main className="flex-1 flex flex-col overflow-hidden p-2">
          <div className="flex min-h-0 flex-1 flex-col overflow-clip rounded-(--radius-shell) border border-border bg-background dark:border-white/10">
            <ControlPanelTopBar
              title={navItems.find((item) => item.id === activeView)?.label ?? ""}
              sidebarCollapsed={collapsed}
              onToggleSidebar={toggle}
              onToggleMouseEnter={collapsed ? showPeek : undefined}
              onToggleMouseLeave={collapsed ? leaveToggle : undefined}
            />
            <div className="scrollbar-hidden flex-1 overflow-y-auto">
              <RequiredModelsBanner />
              {activeView === "history" ? (
                <HistoryView
                  history={history}
                  isLoading={isLoading}
                  hotkey={hotkey}
                  copyToClipboard={copyToClipboard}
                  deleteTranscription={deleteTranscription}
                  clearAllTranscriptions={clearAllTranscriptions}
                  onShowAudioInFolder={showAudioInFolder}
                  onRetryTranscription={retryTranscription}
                  showDiscarded={showDiscarded}
                  onToggleDiscarded={toggleShowDiscarded}
                  onOpenSettings={openSettings}
                />
              ) : (
                <Suspense fallback={null}>
                  <PersonalDictionaryView />
                </Suspense>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
