import type { CSSProperties } from "react";

export type GlowColor = "accent" | "good" | "warn" | "bad";

/**
 * Inline style for a `.surface-glow` card: which light (a token from index.css) and where it comes from.
 * Accent for every card; good / warn / bad only for the "Is it enough?" verdict.
 */
export function glow(color: GlowColor, at = "100% 0%", size?: string): CSSProperties {
  return {
    "--glow": `var(--glow-${color})`,
    "--glow-at": at,
    ...(size ? { "--glow-size": size } : {}),
  } as CSSProperties;
}
