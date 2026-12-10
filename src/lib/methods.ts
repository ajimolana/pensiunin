import type { ChartConfig } from "@/components/ui/chart";
import type { Method } from "@/engine/valuation";

export const METHOD_INFO: Record<Method, { short: string; name: string }> = {
  ean: {
    short: "EAN",
    name: "Entry Age Normal",
  },
  aan: {
    short: "AAN",
    name: "Attained Age Normal",
  },
  puc: {
    short: "PUC",
    name: "Projected Unit Credit",
  },
};

/** Series colors come from --series-* in index.css (light and dark steps). */
export const METHOD_COLOR: Record<Method, string> = {
  ean: "var(--series-ean)",
  aan: "var(--series-aan)",
  puc: "var(--series-puc)",
};

export const METHOD_CHART_CONFIG = {
  ean: { label: "EAN", color: METHOD_COLOR.ean },
  aan: { label: "AAN", color: METHOD_COLOR.aan },
  puc: { label: "PUC", color: METHOD_COLOR.puc },
} satisfies ChartConfig;
