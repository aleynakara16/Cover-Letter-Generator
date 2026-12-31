import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Monitor,
  Moon,
  ShieldCheck,
  Sun,
  XCircle,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { testGeminiConnection } from "@/lib/gemini";
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_MODELS,
  type ExtensionSettings,
  type ThemeMode,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface SettingsPanelProps {
  settings: ExtensionSettings;
  isOnboarding: boolean;
  onSave: (next: ExtensionSettings) => Promise<void>;
  onThemeChange: (theme: ThemeMode) => Promise<void>;
  onDone?: () => void;
}

const THEME_OPTIONS: {
  value: ThemeMode;
  label: string;
  icon: typeof Monitor;
}[] = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

export function SettingsPanel({
  settings,
  isOnboarding,
  onSave,
  onThemeChange,
  onDone,
}: SettingsPanelProps) {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model || DEFAULT_GEMINI_MODEL);
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [testState, setTestState] = useState<
    | { status: "idle" }
    | { status: "ok"; message: string }
    | { status: "error"; message: string }
  >({ status: "idle" });

  const autoSaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current !== null) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  const isPresetModel = GEMINI_MODELS.some((m) => m.value === model);
  const trimmedKey = apiKey.trim();
  const isSavedKey = Boolean(trimmedKey) && trimmedKey === settings.apiKey;

  const scheduleAutoSave = (nextKey: string, nextModel: string) => {
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = window.setTimeout(() => {
      void onSave({
        apiKey: nextKey.trim(),
        model: nextModel.trim() || DEFAULT_GEMINI_MODEL,
        theme: settings.theme,
      });
    }, 350);
  };

  const persistNow = async (nextKey = apiKey, nextModel = model) => {
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    await onSave({
      apiKey: nextKey.trim(),
      model: nextModel.trim() || DEFAULT_GEMINI_MODEL,
      theme: settings.theme,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await persistNow();
      toast.success("Settings saved locally.");
      if (apiKey.trim() && onDone) {
        onDone();
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    if (!apiKey.trim()) {
      setTestState({
        status: "error",
        message: "Enter your Gemini API key first.",
      });
      return;
    }

    setIsTesting(true);
    setTestState({ status: "idle" });
    try {
      await persistNow();
      const result = await testGeminiConnection(
        apiKey,
        model.trim() || DEFAULT_GEMINI_MODEL
      );
      if (result.ok) {
        setTestState({
          status: "ok",
          message: `Connected successfully using ${result.model}.`,
        });
        toast.success(`Gemini connection verified (${result.model}).`);
      } else {
        setTestState({
          status: "error",
          message: result.error.message,
        });
      }
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-3">
      {isOnboarding && (
        <div className="rounded-xl border border-accent/30 bg-accent/10 px-3.5 py-3 text-xs leading-relaxed text-foreground">
          <p className="font-semibold">Welcome to easyCover</p>
          <p className="mt-1 text-muted-foreground">
            Paste your personal Google Gemini API key below (it saves
            automatically in your browser) to start generating cover letters.
          </p>
        </div>
      )}

      {/* Gemini API Key Card */}
      <Card size="sm">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-1.5">
              <KeyRound className="size-3.5 text-accent" />
              Google Gemini API Key
            </CardTitle>
            {isSavedKey && (
              <Badge variant="success" className="gap-1">
                <CheckCircle2 className="size-3" />
                Saved
              </Badge>
            )}
          </div>
          <CardDescription>
            Stored only in your browser&apos;s{" "}
            <code className="font-mono text-[11px]">chrome.storage.local</code>{" "}
            (not read from <code className="font-mono text-[11px]">.env</code>).
            Sent directly to Google Gemini with{" "}
            <code className="font-mono text-[11px]">store: false</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="gemini-api-key">
                GOOGLE_GENERATIVE_AI_API_KEY
              </Label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
              >
                Get API Key
                <ExternalLink className="size-3" />
              </a>
            </div>
            <div className="relative flex items-center">
              <Input
                id="gemini-api-key"
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => {
                  const next = e.target.value;
                  setApiKey(next);
                  setTestState({ status: "idle" });
                  scheduleAutoSave(next, model);
                }}
                onBlur={() => {
                  void persistNow();
                }}
                placeholder="AIzaSy..."
                autoComplete="off"
                spellCheck={false}
                className="pr-9 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? "Hide API key" : "Show API key"}
                className="absolute right-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showKey ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              disabled={isTesting}
              onClick={handleTest}
            >
              {isTesting ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="size-3.5" />
              )}
              {isTesting ? "Testing..." : "Test Connection"}
            </Button>
            <Button
              type="submit"
              size="sm"
              className="flex-1"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save & Continue"}
            </Button>
          </div>

          {testState.status === "ok" && (
            <div className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/10 px-2.5 py-2 text-xs text-success">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
              <span>{testState.message}</span>
            </div>
          )}

          {testState.status === "error" && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-2.5 py-2 text-xs text-destructive">
              <XCircle className="mt-0.5 size-3.5 shrink-0" />
              <span>{testState.message}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Model Selection Card */}
      <Card size="sm">
        <CardHeader>
          <CardTitle>Gemini Model</CardTitle>
          <CardDescription>
            Choose a preset model or enter a custom Gemini model ID.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2.5">
          <div className="grid grid-cols-1 gap-1.5">
            {GEMINI_MODELS.map((item) => {
              const active = model === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setModel(item.value);
                    setTestState({ status: "idle" });
                    void persistNow(apiKey, item.value);
                  }}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background hover:bg-muted"
                  )}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium">{item.label}</div>
                    <div
                      className={cn(
                        "text-[11px]",
                        active ? "text-background/75" : "text-muted-foreground"
                      )}
                    >
                      {item.description}
                    </div>
                  </div>
                  <code
                    className={cn(
                      "shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px]",
                      active
                        ? "bg-background/15 text-background"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {item.value}
                  </code>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="custom-model">
              Model ID {!isPresetModel && "(Custom)"}
            </Label>
            <Input
              id="custom-model"
              type="text"
              value={model}
              onChange={(e) => {
                const next = e.target.value;
                setModel(next);
                setTestState({ status: "idle" });
                scheduleAutoSave(apiKey, next);
              }}
              onBlur={() => {
                void persistNow();
              }}
              placeholder={DEFAULT_GEMINI_MODEL}
              className="h-8 font-mono text-xs"
            />
          </div>
        </CardContent>
      </Card>

      {/* Appearance Card */}
      <Card size="sm">
        <CardHeader>
          <CardTitle>Theme</CardTitle>
          <CardDescription>
            Match Chrome&apos;s appearance or choose a fixed theme.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-1.5">
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = settings.theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => void onThemeChange(option.value)}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  )}
                >
                  <Icon className="size-3.5" />
                  {option.label}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
