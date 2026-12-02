import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "./lib/utils";
import { PAGE_CONTENT_WIDTH_CLASS } from "./ui/pageWidth";
import { CARD_SURFACE_CLASS } from "./ui/surfaces";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useToast } from "./ui/useToast";
import { BookOpen, Plus, Trash2, Upload } from "./icons";
import DictionaryEmptyIllustration from "./DictionaryEmptyIllustration";
import { parseDictionaryImportText } from "../helpers/dictionaryImport";

/**
 * FreeWhispr's dictionary: one personal word list that feeds every
 * transcription prompt. No shared/team lists, no plan limits, no upsell.
 */
export default function PersonalDictionaryView() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [words, setWords] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const load = useCallback(async () => {
    try {
      const stored = await window.electronAPI?.getDictionary?.();
      setWords(Array.isArray(stored) ? stored : []);
    } catch {
      setWords([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const unsubscribe = window.electronAPI?.onDictionaryUpdated?.((next: string[]) => {
      if (Array.isArray(next)) setWords(next);
    });
    return () => unsubscribe?.();
  }, [load]);

  const addWords = useCallback(
    async (incoming: string[]) => {
      const trimmed = incoming.map((word) => word.trim()).filter(Boolean);
      if (trimmed.length === 0 || saving) return;
      setSaving(true);
      try {
        const result = await window.electronAPI?.applyDictionaryChanges?.({ add: trimmed });
        if (result?.success === false) {
          toast({ title: t("dictionary.saveFailed"), variant: "destructive" });
          return;
        }
        await load();
        setDraft("");
      } catch {
        toast({ title: t("dictionary.saveFailed"), variant: "destructive" });
      } finally {
        setSaving(false);
      }
    },
    [load, saving, t, toast]
  );

  const removeWord = useCallback(
    async (word: string) => {
      try {
        await window.electronAPI?.applyDictionaryChanges?.({ remove: [word] });
        await load();
      } catch {
        toast({ title: t("dictionary.removeFailed"), variant: "destructive" });
      }
    },
    [load, t, toast]
  );

  const handleImport = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      try {
        const text = await file.text();
        await addWords(parseDictionaryImportText(text));
      } catch {
        toast({ title: t("dictionary.importFailed"), variant: "destructive" });
      }
    },
    [addWords, t, toast]
  );

  const visibleWords = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return words;
    return words.filter((word) => word.toLowerCase().includes(needle));
  }, [words, query]);

  return (
    <div className={cn(PAGE_CONTENT_WIDTH_CLASS, "px-6 pt-4 pb-8")}>
      <div className="mb-1 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl text-foreground">{t("dictionary.title")}</h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">{t("dictionary.description")}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.csv,.json"
            className="hidden"
            onChange={(event) => {
              void handleImport(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload size={14} className="me-1.5" />
            {t("dictionary.import")}
          </Button>
        </div>
      </div>

      <div className={cn(CARD_SURFACE_CLASS, "mt-5 p-4")}>
        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void addWords([draft]);
          }}
        >
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t("settingsPage.dictionary.placeholder")}
            aria-label={t("settingsPage.dictionary.addWordOrPhrase")}
          />
          <Button type="submit" size="sm" disabled={!draft.trim() || saving}>
            <Plus size={14} className="me-1.5" />
            {t("settingsPage.dictionary.add")}
          </Button>
        </form>
        <p className="mt-2 text-xs text-muted-foreground">
          {t("settingsPage.dictionary.pressEnterToAdd")}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <h3 className="text-sm font-medium text-foreground">
          {t("settingsPage.dictionary.yourWords")}
          <span className="ms-2 text-xs font-normal text-muted-foreground">{words.length}</span>
        </h3>
        {words.length > 0 && (
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("dictionary.search")}
            className="max-w-56"
          />
        )}
      </div>

      <div className={cn(CARD_SURFACE_CLASS, "mt-3 overflow-clip")}>
        {isLoading ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            {t("controlPanel.loading")}
          </div>
        ) : words.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <BookOpen size={28} className="text-muted-foreground/60" />
            <p className="mt-4 text-sm font-medium text-foreground">{t("dictionary.noWords")}</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {t("dictionary.wordsAppearHere")}
            </p>
          </div>
        ) : visibleWords.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            {t("dictionary.noMatches")}
          </div>
        ) : (
          <ul className="divide-y divide-border/60">
            {visibleWords.map((word) => (
              <li key={word} className="group flex items-center gap-3 px-4 py-2.5">
                <BookOpen size={14} className="shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">{word}</span>
                <button
                  type="button"
                  onClick={() => void removeWord(word)}
                  aria-label={t("dictionary.removeWord")}
                  className="rounded p-1 text-muted-foreground/70 opacity-0 transition-colors hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
