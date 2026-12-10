/**
 * The screen lives in the URL hash (#/quiz/3, #/result), so a refresh, a bookmark or a shared link
 * opens the same screen. A hash, not a path, so any static host serves it without rewrite rules.
 */
export type Stage = "welcome" | "quiz" | "calculating" | "result";

export interface Route {
  stage: Stage;
  /** Zero-based question index; the URL shows it one-based. */
  step: number;
}

export function parseRoute(hash: string): Route {
  const quiz = /^#\/quiz\/(\d+)$/.exec(hash);
  if (quiz) return { stage: "quiz", step: Math.max(0, Number(quiz[1]) - 1) };
  if (hash === "#/result") return { stage: "result", step: 0 };
  return { stage: "welcome", step: 0 };
}

export function routeHash({ stage, step }: Route): string {
  if (stage === "quiz") return `#/quiz/${step + 1}`;
  // The calculating pause shares the result's address: a refresh during it just shows the result.
  if (stage === "result" || stage === "calculating") return "#/result";
  return "#/";
}
