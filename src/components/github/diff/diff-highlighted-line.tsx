// ─────────────────────────────────────────────────────────────────────────────
// diff-highlighted-line.tsx
// Renders a single diff line with Shiki syntax-highlighted tokens.
// When tokens are not yet available (e.g. Shiki is still loading) the parent
// component is responsible for falling back to plain text.
// ─────────────────────────────────────────────────────────────────────────────

import type { CSSProperties } from "react";
import type { ThemedToken } from "shiki";

interface HighlightedLineProps {
  /** Pre-tokenised output from Shiki for this line. */
  tokens: ThemedToken[];
  /** The diff prefix character to render before the tokens ("+", "−", " "). */
  prefix: string;
}

/**
 * Renders each Shiki token as a <span> with light/dark theme colours injected
 * via CSS custom properties so that a single CSS rule can switch themes.
 */
export function HighlightedLine({ tokens, prefix }: HighlightedLineProps) {
  return (
    <>
      {/* Diff gutter character (+/-/space) shown before the code */}
      {prefix}

      {tokens.map((token, i) => {
        // htmlStyle carries dual-theme colours produced by Shiki's
        // "dual-theme" transformer; fall back to the single-theme color.
        const style = token.htmlStyle as Record<string, string> | undefined;
        const lightColor = style?.color ?? token.color ?? "";
        const darkColor = style?.["--shiki-dark"] ?? lightColor;

        return (
          <span
            key={i}
            data-token
            style={
              {
                color: lightColor,
                "--token-dark": darkColor,
              } as CSSProperties
            }
          >
            {token.content}
          </span>
        );
      })}
    </>
  );
}

