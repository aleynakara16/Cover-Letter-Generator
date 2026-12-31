import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Clock, KeyRound, Settings, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/sonner";
import { CoverLetterForm } from "@/components/cover-letter/cover-letter-form";
import { CoverLetterOutput } from "@/components/cover-letter/cover-letter-output";
import { SettingsPanel } from "@/components/settings/settings-panel";
import { HistoryPanel } from "@/components/history/history-panel";
import { useApplyTheme } from "@/hooks/use-apply-theme";
import { useCoverLetterStream } from "@/hooks/use-cover-letter-stream";
import type { CoverLetterFormValues } from "@/lib/schemas";
import {
  DEFAULT_SETTINGS,
  addHistoryItem,
  clearHistory,
  clearSavedResume,
  deleteHistoryItem,
  loadHistory,
  loadPreferredTone,
  loadSavedResume,
  loadSettings,
  savePreferredTone,
  saveResume,
  saveSettings,
} from "@/lib/storage";
import type {
  ExtensionSettings,
  HistoryItem,
  SavedResume,
  ThemeMode,
  Tone,
} from "@/lib/types";

type ActiveTab = "generate" | "history" | "settings";

interface LastRequest {
  values: CoverLetterFormValues;
  sourceTitle?: string;
  sourceUrl?: string;
}

export function App() {
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("generate");
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS);
  const [savedResume, setSavedResume] = useState<SavedResume | null>(null);
  const [preferredTone, setPreferredTone] = useState<Tone>("professional");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const lastRequestRef = useRef<LastRequest | null>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  const {
    content,
    isStreaming,
    error,
    errorCode,
    start,
    stop,
    setContent,
    resetError,
  } = useCoverLetterStream();

  useApplyTheme(settings.theme);

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      const [loadedSettings, loadedResume, loadedHistory, loadedTone] =
        await Promise.all([
          loadSettings(),
          loadSavedResume(),
          loadHistory(),
          loadPreferredTone(),
        ]);

      if (!mounted) return;
      setSettings(loadedSettings);
      setSavedResume(loadedResume);
      setHistory(loadedHistory);
      setPreferredTone(loadedTone);
      if (!loadedSettings.apiKey) {
        setActiveTab("settings");
      }
      setHydrated(true);
    }

    void hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const hasApiKey = Boolean(settings.apiKey.trim());

  const runGeneration = async (req: LastRequest) => {
    if (!settings.apiKey.trim()) {
      toast.error("Please add your Gemini API key in Settings first.");
      setActiveTab("settings");
      return;
    }

    lastRequestRef.current = req;
    setHasSubmitted(true);

    requestAnimationFrame(() => {
      outputRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });

    const generated = await start({
      apiKey: settings.apiKey,
      model: settings.model,
      input: req.values,
    });

    if (generated) {
      const snippet = req.values.jobDescription
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 90);
      const updatedHistory = await addHistoryItem({
        content: generated,
        tone: req.values.tone,
        jobSnippet: snippet,
        sourceTitle: req.sourceTitle,
        sourceUrl: req.sourceUrl,
      });
      setHistory(updatedHistory);
    }
  };

  const handleFormSubmit = (
    values: CoverLetterFormValues,
    meta?: { sourceTitle?: string; sourceUrl?: string }
  ) => {
    void runGeneration({
      values,
      sourceTitle: meta?.sourceTitle,
      sourceUrl: meta?.sourceUrl,
    });
  };

  const handleRetryOrRegenerate = () => {
    if (!lastRequestRef.current) return;
    void runGeneration(lastRequestRef.current);
  };

  const handleSaveSettings = async (next: ExtensionSettings) => {
    const saved = await saveSettings(next);
    setSettings(saved);
    if (saved.apiKey && errorCode === "missing_key") {
      resetError();
    }
  };

  const handleThemeChange = async (theme: ThemeMode) => {
    const saved = await saveSettings({ ...settings, theme });
    setSettings(saved);
  };

  const handleSaveResume = (text: string, fileName: string | null) => {
    void saveResume(text, fileName).then((saved) => {
      setSavedResume(saved);
    });
  };

  const handleClearResume = () => {
    void clearSavedResume().then(() => {
      setSavedResume(null);
    });
  };

  const handleToneChange = (tone: Tone) => {
    setPreferredTone(tone);
    void savePreferredTone(tone);
  };

  const handleLoadHistoryItem = (item: HistoryItem) => {
    stop();
    resetError();
    setContent(item.content);
    setHasSubmitted(true);
    setActiveTab("generate");
    toast.success("Loaded cover letter into editor.");
  };

  const handleDeleteHistoryItem = (id: string) => {
    void deleteHistoryItem(id).then((updated) => {
      setHistory(updated);
      toast.success("Removed from history.");
    });
  };

  const handleClearHistory = () => {
    void clearHistory().then(() => {
      setHistory([]);
      toast.success("History cleared.");
    });
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6 text-xs text-muted-foreground">
        Loading easyCover...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-border bg-background/90 px-3.5 py-2.5 backdrop-blur-md">
        <Logo />
        <div className="flex items-center gap-1.5">
          {hasApiKey ? (
            <Badge
              variant="secondary"
              className="max-w-[140px] truncate font-mono text-[10px]"
              title={`Active model: ${settings.model}`}
            >
              {settings.model}
            </Badge>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="xs"
              className="gap-1 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setActiveTab("settings")}
            >
              <KeyRound className="size-3" />
              Set API Key
            </Button>
          )}
        </div>
      </header>

      {/* Main Side Panel Content */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col p-3.5">
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as ActiveTab)}
        >
          <TabsList>
            <TabsTrigger value="generate">
              <Sparkles />
              Generate
            </TabsTrigger>
            <TabsTrigger value="history">
              <Clock />
              History
              {history.length > 0 && (
                <span className="ml-0.5 rounded-full bg-foreground/10 px-1.5 py-0.2 font-mono text-[10px] leading-4">
                  {history.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="generate" className="flex flex-col gap-3">
            {!hasApiKey && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs">
                <span className="text-foreground">
                  Add your Gemini API key to generate letters.
                </span>
                <Button
                  type="button"
                  size="xs"
                  onClick={() => setActiveTab("settings")}
                >
                  Open Settings
                </Button>
              </div>
            )}

            <CoverLetterForm
              savedResume={savedResume}
              preferredTone={preferredTone}
              isSubmitting={isStreaming}
              onSubmit={handleFormSubmit}
              onStop={stop}
              onSaveResume={handleSaveResume}
              onClearResume={handleClearResume}
              onToneChange={handleToneChange}
            />

            <div ref={outputRef}>
              <CoverLetterOutput
                content={content}
                isStreaming={isStreaming}
                error={error}
                errorCode={errorCode}
                hasSubmitted={hasSubmitted}
                onContentChange={setContent}
                onStop={stop}
                onRetry={handleRetryOrRegenerate}
                onRegenerate={handleRetryOrRegenerate}
                onOpenSettings={() => setActiveTab("settings")}
              />
            </div>
          </TabsContent>

          <TabsContent value="history">
            <HistoryPanel
              items={history}
              onLoad={handleLoadHistoryItem}
              onDelete={handleDeleteHistoryItem}
              onClearAll={handleClearHistory}
            />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsPanel
              settings={settings}
              isOnboarding={!hasApiKey}
              onSave={handleSaveSettings}
              onThemeChange={handleThemeChange}
              onDone={() => setActiveTab("generate")}
            />
          </TabsContent>
        </Tabs>
      </main>

      <Toaster theme={settings.theme} />
    </div>
  );
}
