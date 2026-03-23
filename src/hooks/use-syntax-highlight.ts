"use client";

import { useState, useEffect, useCallback } from "react";
import type { HighlighterCore, ThemedToken } from "shiki";

const EXTENSION_TO_LANG: Record<string, string> = {
  ts: "typescript",
  tsx: "tsx",
  js: "javascript",
  jsx: "jsx",
  json: "json",
  css: "css",
  scss: "scss",
  html: "html",
  xml: "xml",
  md: "markdown",
  yaml: "yaml",
  yml: "yaml",
  py: "python",
  rb: "ruby",
  rs: "rust",
  go: "go",
  java: "java",
  kt: "kotlin",
  swift: "swift",
  c: "c",
  cpp: "cpp",
  h: "c",
  hpp: "cpp",
  cs: "csharp",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
  sql: "sql",
  graphql: "graphql",
  vue: "vue",
  svelte: "svelte",
  toml: "toml",
  dockerfile: "dockerfile",
  makefile: "makefile",
  gradle: "groovy",
};

export function getLanguageFromFilename(filename: string): string | null {
  const lower = filename.toLowerCase();
  const basename = lower.split("/").pop() ?? "";

  // Special filenames
  if (basename === "dockerfile") return "dockerfile";
  if (basename === "makefile") return "makefile";

  const ext = basename.split(".").pop();
  if (!ext) return null;

  return EXTENSION_TO_LANG[ext] ?? null;
}

// Module-level singleton
let highlighterPromise: Promise<HighlighterCore> | null = null;
const loadedLangs = new Set<string>();

function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = import("shiki").then(({ createHighlighter }) =>
      createHighlighter({
        themes: ["github-light", "github-dark"],
        langs: [],
      }),
    );
  }
  return highlighterPromise;
}

export interface HighlightResult {
  lines: ThemedToken[][];
}

export function useSyntaxHighlight() {
  const [highlighter, setHighlighter] = useState<HighlighterCore | null>(null);
  const [, setVersion] = useState(0); // force re-render when new lang loads

  useEffect(() => {
    getHighlighter().then(setHighlighter);
  }, []);

  const highlightCode = useCallback(
    (code: string, lang: string | null): HighlightResult | null => {
      if (!highlighter || !lang) return null;

      // Load language if not loaded yet
      if (!loadedLangs.has(lang)) {
        loadedLangs.add(lang);
        highlighter
          .loadLanguage(lang as Parameters<typeof highlighter.loadLanguage>[0])
          .then(() => setVersion((v) => v + 1))
          .catch(() => {
            // Language not supported by Shiki — remove from loaded set
            loadedLangs.delete(lang);
          });
        return null;
      }

      // Check if language is actually available
      const loadedLanguages = highlighter.getLoadedLanguages();
      if (!loadedLanguages.includes(lang)) return null;

      try {
        const result = highlighter.codeToTokens(code, {
          themes: { light: "github-light", dark: "github-dark" },
          lang,
        });
        return { lines: result.tokens };
      } catch {
        return null;
      }
    },
    [highlighter],
  );

  return { highlightCode, isReady: !!highlighter };
}
