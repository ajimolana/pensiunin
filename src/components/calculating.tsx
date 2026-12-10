import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useI18n } from "@/i18n/context";
import { cn } from "@/lib/utils";

const STEP_MS = 550;

/**
 * A short pause that names what is being worked out. The math is instant, but a result that
 * appears with no visible work reads as a guess; this takes under two seconds, and less with
 * reduced motion.
 */
export function Calculating({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const steps = t.quiz.loading.steps;
  const [done, setDone] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ms = reduced ? 150 : STEP_MS;
    const timers = steps.map((_, idx) => window.setTimeout(() => setDone(idx + 1), ms * (idx + 1)));
    timers.push(window.setTimeout(onDone, ms * (steps.length + 1)));
    return () => timers.forEach(window.clearTimeout);
  }, [steps, onDone]);

  return (
    <div className="mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-sm flex-col items-center justify-center gap-8 px-5 animate-in fade-in" role="status">
      {/* A gradient arc with a rounded head, turning on a soft track: livelier than a plain spinner icon. */}
      <div className="relative size-20" aria-hidden>
        <div className="absolute inset-0 rounded-full border-[6px] border-brand-soft" />
        <div className="spinner-arc absolute inset-0 motion-safe:animate-spin">
          <span className="absolute top-0 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-primary [box-shadow:0_0_10px_var(--primary)]" />
        </div>
      </div>
      <h1 className="text-center text-xl font-bold">{t.quiz.loading.title}</h1>
      <ul className="flex w-full flex-col gap-3">
        {steps.map((step, idx) => (
          <li
            key={step}
            className={cn(
              "flex items-center gap-3 text-muted-foreground transition-colors duration-300",
              idx < done && "text-foreground",
            )}
          >
            <span
              className={cn(
                "flex size-6 items-center justify-center rounded-full border-2 border-input transition-colors duration-300",
                idx < done && "border-primary bg-primary text-primary-foreground",
              )}
            >
              {idx < done && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
            </span>
            {step}
          </li>
        ))}
      </ul>
    </div>
  );
}
