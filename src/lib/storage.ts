import {
  DEFAULT_GEMINI_MODEL,
  type ExtensionSettings,
  type HistoryItem,
  type SavedResume,
  type ThemeMode,
  type Tone,
} from "@/lib/types";

const STORAGE_KEYS = {
  settings: "easycover_settings",
  resume: "easycover_resume",
  history: "easycover_history",
  tone: "easycover_preferred_tone",
} as const;

const MAX_HISTORY_ITEMS = 8;

export const DEFAULT_SETTINGS: ExtensionSettings = {
  apiKey: "",
  model: DEFAULT_GEMINI_MODEL,
  theme: "system",
};

function hasChromeStorage(): boolean {
  return (
    typeof chrome !== "undefined" &&
    typeof chrome.storage !== "undefined" &&
    typeof chrome.storage.local !== "undefined"
  );
}

async function storageGet<T>(key: string): Promise<T | null> {
  if (hasChromeStorage()) {
    const result = await chrome.storage.local.get(key);
    return (result[key] as T | undefined) ?? null;
  }

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function storageSet<T>(key: string, value: T): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [key]: value });
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in fallback mode
  }
}

async function storageRemove(key: string): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.local.remove(key);
    return;
  }

  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

function isThemeMode(value: unknown): value is ThemeMode {
  return value === "system" || value === "light" || value === "dark";
}

export async function loadSettings(): Promise<ExtensionSettings> {
  const stored = await storageGet<Partial<ExtensionSettings>>(
    STORAGE_KEYS.settings
  );
  return {
    apiKey: typeof stored?.apiKey === "string" ? stored.apiKey : "",
    model:
      typeof stored?.model === "string" && stored.model.trim()
        ? stored.model.trim()
        : DEFAULT_GEMINI_MODEL,
    theme: isThemeMode(stored?.theme) ? stored.theme : "system",
  };
}

export async function saveSettings(
  settings: ExtensionSettings
): Promise<ExtensionSettings> {
  const normalized: ExtensionSettings = {
    apiKey: settings.apiKey.trim(),
    model: settings.model.trim() || DEFAULT_GEMINI_MODEL,
    theme: isThemeMode(settings.theme) ? settings.theme : "system",
  };
  await storageSet(STORAGE_KEYS.settings, normalized);
  return normalized;
}

export async function loadSavedResume(): Promise<SavedResume | null> {
  const stored = await storageGet<Partial<SavedResume>>(STORAGE_KEYS.resume);
  if (!stored || typeof stored.text !== "string" || !stored.text.trim()) {
    return null;
  }
  return {
    text: stored.text,
    fileName: typeof stored.fileName === "string" ? stored.fileName : null,
    updatedAt:
      typeof stored.updatedAt === "number" ? stored.updatedAt : Date.now(),
  };
}

export async function saveResume(
  text: string,
  fileName: string | null = null
): Promise<SavedResume | null> {
  if (!text.trim()) {
    await storageRemove(STORAGE_KEYS.resume);
    return null;
  }
  const payload: SavedResume = {
    text,
    fileName,
    updatedAt: Date.now(),
  };
  await storageSet(STORAGE_KEYS.resume, payload);
  return payload;
}

export async function clearSavedResume(): Promise<void> {
  await storageRemove(STORAGE_KEYS.resume);
}

export async function loadHistory(): Promise<HistoryItem[]> {
  const stored = await storageGet<HistoryItem[]>(STORAGE_KEYS.history);
  if (!Array.isArray(stored)) return [];
  return stored.slice(0, MAX_HISTORY_ITEMS);
}

export async function addHistoryItem(
  item: Omit<HistoryItem, "id" | "createdAt">
): Promise<HistoryItem[]> {
  const existing = await loadHistory();
  const nextItem: HistoryItem = {
    ...item,
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
  };
  const updated = [nextItem, ...existing].slice(0, MAX_HISTORY_ITEMS);
  await storageSet(STORAGE_KEYS.history, updated);
  return updated;
}

export async function deleteHistoryItem(id: string): Promise<HistoryItem[]> {
  const existing = await loadHistory();
  const updated = existing.filter((item) => item.id !== id);
  await storageSet(STORAGE_KEYS.history, updated);
  return updated;
}

export async function clearHistory(): Promise<void> {
  await storageRemove(STORAGE_KEYS.history);
}

export async function loadPreferredTone(): Promise<Tone> {
  const stored = await storageGet<string>(STORAGE_KEYS.tone);
  if (
    stored === "professional" ||
    stored === "startup" ||
    stored === "friendly" ||
    stored === "confident"
  ) {
    return stored;
  }
  return "professional";
}

export async function savePreferredTone(tone: Tone): Promise<void> {
  await storageSet(STORAGE_KEYS.tone, tone);
}
