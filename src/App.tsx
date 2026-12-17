import { useCallback, useEffect, useMemo, useState } from "react";
import { Calculating } from "@/components/calculating";
import { LanguageToggle } from "@/components/language-toggle";
import { Questionnaire } from "@/components/questionnaire";
import { ResultStory } from "@/components/result-story";
import { ThemeToggle } from "@/components/theme-toggle";
import { Welcome } from "@/components/welcome";
import { TooltipProvider } from "@/components/ui/tooltip";
import { parseRoute, routeHash, type Route, type Stage } from "@/lib/route";
import { useI18n } from "@/i18n/context";
import { computePlan } from "@/lib/plan";
import {
  EMPTY_DRAFT,
  clearDraft,
  clearParams,
  draftFromParams,
  draftToParams,
  loadDraft,
  loadParams,
  saveDraft,
  saveParams,
  type Draft,
  type Params,
} from "@/lib/params";

/** The screen to open on load: the one in the URL, unless what it needs is gone (no saved result). */
function initialRoute(hasResult: boolean): Route {
  const route = parseRoute(window.location.hash);
  return route.stage === "result" && !hasResult ? { stage: "welcome", step: 0 } : route;
}

function App() {
  const { t } = useI18n();
  const [params, setParams] = useState<Params | null>(loadParams);
  const [initial] = useState(() => initialRoute(params !== null));
  const [stage, setStage] = useState<Stage>(initial.stage);
  const [step, setStep] = useState(initial.step);
  const [draft, setDraft] = useState<Draft>(() => loadDraft() ?? EMPTY_DRAFT);
  useEffect(() => saveDraft(draft), [draft]);

  /**
   * Every screen is a history entry, so the phone's back button steps back through the questions
   * instead of leaving the site. `replace` is for screens nobody should return to (the calculating pause).
   */
  const go = useCallback((next: Stage, nextStep = 0, replace = false) => {
    setStage(next);
    setStep(nextStep);
    const route: Route = { stage: next, step: nextStep };
    if (replace) window.history.replaceState(route, "", routeHash(route));
    else window.history.pushState(route, "", routeHash(route));
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    // Normalise the address of the screen we opened on (an unknown or stale hash becomes the real one).
    window.history.replaceState(initial, "", routeHash(initial));
    const onPop = () => {
      // Read the hash, not history.state: a hand-edited or pasted URL has no state.
      const route = parseRoute(window.location.hash);
      setStage(route.stage);
      setStep(route.step);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [initial]);

  const commit = (next: Params) => {
    setParams(next);
    saveParams(next);
  };

  const computed = useMemo(() => (params ? computePlan(params) : null), [params]);

  const showResult = useCallback(() => go("result", 0, true), [go]);

  return (
    <TooltipProvider>
      {/* Decorations may reach past the edges; they never make the page scroll sideways. */}
      <div className="flex min-h-svh flex-col overflow-x-clip">
        <div className="app-backdrop" aria-hidden />
        <header className="sticky top-0 z-30 border-b border-transparent bg-background/60 backdrop-blur-md print:hidden">
          <div className="mx-auto flex h-14 max-w-6xl 2xl:max-w-[88rem] items-center justify-between gap-4 px-5">
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              onClick={() => go("welcome")}
              aria-label={t.app.home}
            >
              <img src={`${import.meta.env.BASE_URL}favicon.png?v=3`} alt="" className="size-10" />
              <span className="text-lg font-extrabold tracking-tight">Pensiunin</span>
            </button>
            <div className="flex items-center gap-1">
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className={`flex-1 ${stage === "welcome" || (stage === "result" && !(params && computed)) ? "flex flex-col" : ""}`}>
          {stage === "welcome" && (
            <Welcome
              onStart={() => {
                setDraft(EMPTY_DRAFT);
                go("quiz");
              }}
              onResume={params && computed ? () => go("result") : null}
            />
          )}

          {stage === "quiz" && (
            <Questionnaire
              draft={draft}
              step={step}
              onChange={setDraft}
              onStep={(next) => go("quiz", next)}
              onExit={() => go("welcome")}
              onFinish={() => {
                const next = draftToParams(draft);
                if (!next) return;
                commit(next);
                go("calculating");
              }}
            />
          )}

          {stage === "calculating" && <Calculating onDone={showResult} />}

          {stage === "result" && !(params && computed) && (
            <Welcome onStart={() => go("quiz")} onResume={null} />
          )}

          {stage === "result" && params && computed && (
            <ResultStory
              params={params}
              result={computed.result}
              savings={computed.savings}
              onChange={commit}
              onEdit={() => {
                setDraft(draftFromParams(params));
                go("quiz", 1);
              }}
              onRestart={() => {
                clearParams();
                clearDraft();
                setParams(null);
                setDraft(EMPTY_DRAFT);
                go("welcome");
              }}
            />
          )}
        </main>

        <footer className="mx-auto max-w-6xl 2xl:max-w-[88rem] px-5 pt-6 pb-8 text-center text-xs text-muted-foreground/60 print:hidden">
          {t.app.madeBy}{" "}
          <a
            href="https://maulworks.vercel.app"
            className="underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:text-foreground focus-visible:underline outline-none"
          >
            Maulana Raji Shofil Fuadi
          </a>
        </footer>
      </div>
    </TooltipProvider>
  );
}

export default App;
