import { useCallback, useEffect, useRef, useState } from "react";
import {
  GeminiError,
  streamCoverLetter,
  type GeminiErrorCode,
} from "@/lib/gemini";
import type { CoverLetterInput } from "@/lib/types";

export interface StreamGenerationResult {
  content: string;
  isStreaming: boolean;
  error: string | null;
  errorCode: GeminiErrorCode | null;
  start: (params: {
    apiKey: string;
    model?: string;
    input: CoverLetterInput;
  }) => Promise<string | null>;
  stop: () => void;
  setContent: (value: string) => void;
  resetError: () => void;
}

export function useCoverLetterStream(): StreamGenerationResult {
  const [content, setContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<GeminiErrorCode | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  }, []);

  const resetError = useCallback(() => {
    setError(null);
    setErrorCode(null);
  }, []);

  const start = useCallback(
    async ({
      apiKey,
      model,
      input,
    }: {
      apiKey: string;
      model?: string;
      input: CoverLetterInput;
    }): Promise<string | null> => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setContent("");
      setError(null);
      setErrorCode(null);
      setIsStreaming(true);

      try {
        const result = await streamCoverLetter({
          apiKey,
          model,
          input,
          signal: controller.signal,
          onChunk: (delta) => {
            setContent((prev) => prev + delta);
          },
        });
        return result;
      } catch (err) {
        if (err instanceof GeminiError) {
          if (err.code === "aborted") {
            return null;
          }
          setError(err.message);
          setErrorCode(err.code);
          return null;
        }

        const fallback =
          err instanceof Error ? err.message : "Something went wrong.";
        setError(fallback);
        setErrorCode("unknown");
        return null;
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setIsStreaming(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  return {
    content,
    isStreaming,
    error,
    errorCode,
    start,
    stop,
    setContent,
    resetError,
  };
}
