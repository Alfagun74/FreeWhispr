import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "./lib/utils";
import { useUiLocale } from "../hooks/useUiLocale";
import { PAGE_CONTENT_WIDTH_CLASS } from "./ui/pageWidth";
import { Loader2, Trash2, Archive } from "./icons";
import TranscriptionItem from "./ui/TranscriptionItem";
import ThemedEmptyIllustration from "./ui/ThemedEmptyIllustration";
import DictationHotkeyHint from "./ui/DictationHotkeyHint";
import historyEmptyLight from "../assets/empty-states/home-history-light.svg";
import historyEmptyDark from "../assets/empty-states/home-history-dark.svg";
import type { TranscriptionItem as TranscriptionItemType } from "../types/electron";
import { formatDateGroup } from "../utils/dateFormatting";

interface HistoryViewProps {
  history: TranscriptionItemType[];
  isLoading: boolean;
  hotkey: string;
  copyToClipboard: (text: string) => void;
  deleteTranscription: (id: number) => void;
  clearAllTranscriptions: () => void;
  onShowAudioInFolder: (id: number) => void;
  onRetryTranscription: (id: number, options?: { isRecover?: boolean }) => Promise<void>;
  onOpenSettings: (section?: string) => void;
  showDiscarded: boolean;
  onToggleDiscarded: () => void;
}

/**
 * The dictation history. FreeWhispr keeps this list deliberately plain: one
 * grouped list, copy, retry, delete, clear. No meetings rail, no upsells.
 */
export default function HistoryView({
  history,
  isLoading,
  hotkey,
  copyToClipboard,
  deleteTranscription,
  clearAllTranscriptions,
  onShowAudioInFolder,
  onRetryTranscription,
  onOpenSettings,
  showDiscarded,
  onToggleDiscarded,
}: HistoryViewProps) {
  const { t } = useTranslation();
  const locale = useUiLocale();
  const hasHistory = history.length > 0;

  const groupedHistory = useMemo(() => {
    if (history.length === 0) return [];

    const groups: { label: string; items: TranscriptionItemType[] }[] = [];
    let currentLabel: string | null = null;

    for (const item of history) {
      const label = formatDateGroup(item.timestamp, t, locale);
      if (label !== currentLabel) {
        groups.push({ label, items: [item] });
        currentLabel = label;
      } else {
        groups[groups.length - 1].items.push(item);
      }
    }

    return groups;
  }, [history, t, locale]);

  const discardedToggle = (
    <button
      onClick={onToggleDiscarded}
      className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] text-muted-foreground/70 hover:!text-foreground hover:!bg-black/5 dark:hover:!bg-white/5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring/30 transition-all duration-200"
    >
      <Archive size={11} />
      <span>
        {showDiscarded
          ? t("controlPanel.history.discarded.hide")
          : t("controlPanel.history.discarded.show")}
      </span>
    </button>
  );

  return (
    <div className={cn(PAGE_CONTENT_WIDTH_CLASS, "px-6 pt-4 pb-6")}>
      <h2 className={cn("mb-4 text-xl text-foreground", isLoading && !hasHistory && "invisible")}>
        {t(hasHistory ? "controlPanel.history.welcomeBack" : "controlPanel.history.welcome")}
      </h2>

      {isLoading && history.length === 0 ? (
        <div className="rounded-2xl border border-border/70 bg-card/50 dark:border-white/10 dark:bg-surface-2/60">
          <div className="flex items-center justify-center gap-2 py-10">
            <Loader2 size={14} className="animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">{t("controlPanel.loading")}</span>
          </div>
        </div>
      ) : history.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center px-4 pt-6 text-center">
          <ThemedEmptyIllustration
            light={historyEmptyLight}
            dark={historyEmptyDark}
            width={560}
            height={102}
            className="[mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]"
          />
          <h2 className="mt-6 text-lg font-semibold text-foreground">
            {t("controlPanel.history.empty")}
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {t("controlPanel.history.emptyDescription")}
          </p>
          <DictationHotkeyHint hotkey={hotkey} className="mt-2" />
        </div>
      ) : (
        <div className="group">
          {groupedHistory.map((group, index) => (
            <div key={group.label} className={index > 0 ? "mt-6" : ""}>
              <div className="sticky -top-1 z-10 -mx-6 px-6 pt-2 pb-2.5 bg-background flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{group.label}</span>
                {index === 0 && (
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
                    {discardedToggle}
                    <button
                      onClick={clearAllTranscriptions}
                      className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] text-muted-foreground/70 hover:!text-destructive hover:!bg-destructive/8 dark:hover:!bg-destructive/10 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring/30 transition-all duration-200"
                    >
                      <Trash2 size={11} />
                      <span>{t("controlPanel.history.clearAll")}</span>
                    </button>
                  </div>
                )}
              </div>
              <div className="relative z-0 overflow-clip rounded-2xl border border-border/70 bg-card/50 divide-y divide-border/60 dark:border-white/10 dark:bg-surface-2/60">
                {group.items.map((item) => (
                  <TranscriptionItem
                    key={item.id}
                    item={item}
                    onCopy={copyToClipboard}
                    onDelete={deleteTranscription}
                    onShowAudioInFolder={onShowAudioInFolder}
                    onRetryTranscription={onRetryTranscription}
                    onOpenSettings={(section) => onOpenSettings(section ?? "transcription")}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
