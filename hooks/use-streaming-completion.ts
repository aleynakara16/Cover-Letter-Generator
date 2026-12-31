"use client";

import { useCallback, useRef, useState } from "react";

interface UseStreamingCompletionOptions {
  endpoint: string;
  onComplete?: (fullText: string) => void;
}

export function useStreamingCompletion({
  endpoint,
  onComplete,
}: UseStreamingCompletionOptions) {
  const [content, setContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastPayload = useRef<unknown>(null);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(
    async (payload: unknown) => {
      lastPayload.current = payload;
      setError(null);
      setContent("");
      setIsStreaming(true);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.error ?? "Something went wrong. Please try again.");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let full = "";

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          full += chunk;
          setContent(full);
        }

        const trailing = decoder.decode();
        if (trailing) {
          full += trailing;
          setContent(full);
        }

        if (!full.trim()) {
          throw new Error(
            "No cover letter text was returned. Please try again."
          );
        }

        onComplete?.(full);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError((err as Error).message || "Something went wrong. Please try again.");
      } finally {
        setIsStreaming(false);
      }
    },
    [endpoint, onComplete]
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  const retry = useCallback(() => {
    if (lastPayload.current) run(lastPayload.current);
  }, [run]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setContent("");
    setError(null);
    setIsStreaming(false);
  }, []);

  return { content, setContent, isStreaming, error, run, stop, retry, reset };
}
