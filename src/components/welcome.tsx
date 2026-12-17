import { ArrowRight, CalendarCheck, HandCoins, History, Scale, ShieldCheck, Sparkles } from "lucide-react";
import { Illustration } from "@/components/illustration";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/context";

const POINT_ICONS = [CalendarCheck, HandCoins, Scale];
const TRUST_ICONS = [ShieldCheck, Sparkles];

export function Welcome({ onStart, onResume }: { onStart: () => void; onResume: (() => void) | null }) {
  const { t } = useI18n();
  const w = t.welcome;
  return (
    <div className="mx-auto grid w-full max-w-6xl 2xl:max-w-[88rem] items-center gap-10 px-5 py-10 animate-in fade-in duration-500 sm:py-16 lg:my-auto lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-balance sm:text-5xl">{w.title}</h1>
        <p className="max-w-md text-lg text-pretty text-muted-foreground">{w.text}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" className="h-13 rounded-full px-8 text-base font-semibold bg-clip-border transition-shadow hover:bg-primary hover:shadow-[0_0_24px_-4px_var(--primary)] active:scale-95" onClick={onStart}>
            {w.start}
            <ArrowRight aria-hidden />
          </Button>
          {onResume && (
            <Button size="lg" variant="outline" className="h-13 rounded-full px-6 text-base" onClick={onResume}>
              <History aria-hidden />
              {w.resume}
            </Button>
          )}
        </div>
        <ul className="flex flex-col gap-2 pt-2 text-sm text-muted-foreground">
          {w.trust.map((line, idx) => {
            const Icon = TRUST_ICONS[idx];
            return (
              <li key={line} className="flex items-center gap-2">
                <Icon className="size-4 text-primary" aria-hidden />
                {line}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="relative">
        <div aria-hidden className="absolute -inset-6 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,var(--hero-glow),transparent)] blur-2xl" />
        <HorizonRings className="absolute bottom-0 left-1/2 -z-10 w-[170%] max-w-none -translate-x-1/2 translate-y-[18%]" />
        <div className="flex flex-col gap-3 surface-glow top-line rounded-3xl border p-5 sm:p-6">
          <div className="flex items-center gap-3 pb-2">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft">
              <Illustration name="sunrise" className="size-10" />
            </div>
            <p className="font-semibold">{t.app.tagline}</p>
          </div>
          {w.points.map((point, idx) => {
            const Icon = POINT_ICONS[idx];
            return (
              <div key={point.title} className="flex gap-3 rounded-2xl bg-muted/60 p-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-card text-sm font-bold text-primary ring-1 ring-border">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="font-semibold">{point.title}</span>
                  <span className="text-sm text-muted-foreground">{point.text}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Decoration behind the welcome card: a rising sun's rings on the horizon, drawn in the accent. */
function HorizonRings({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 600 400" aria-hidden className={className}>
      <defs>
        <radialGradient id={`${id}-fade`} gradientUnits="userSpaceOnUse" cx="300" cy="400" r="330">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.7" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-fadeY`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="white" />
          <stop offset="70%" stopColor="white" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-m`}>
          <rect width="600" height="400" fill={`url(#${id}-fadeY)`} />
        </mask>
      </defs>
      <g fill="none" stroke={`url(#${id}-fade)`} mask={`url(#${id}-m)`}>
        {[130, 180, 230, 280].map((r, i) => (
          <circle key={r} cx="300" cy="400" r={r} strokeWidth={1.4} strokeDasharray={i % 2 ? "2 7" : undefined} />
        ))}
      </g>
    </svg>
  );
}
