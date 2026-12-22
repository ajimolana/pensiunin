import { Area, ComposedChart, Line, CartesianGrid, ReferenceArea, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { useI18n } from "@/i18n/context";
import { formatRupiahApprox, formatRupiahCompact, formatRupiahRound } from "@/lib/format";
import type { LifetimePath } from "@/lib/lifetime";
import { useMediaQuery } from "@/lib/use-media-query";

interface Props {
  path: LifetimePath;
  currentAge: number;
  retirementAge: number;
  lifeAge: number;
  /** Employee only: the fund needed for 70% of the last salary, as a multiple of the plan's fund. */
  needScale: number | null;
}

/**
 * One series, the money behind the pension over a whole life: it climbs while saving, then is spent
 * in retirement. The retirement years are shaded, and the average lifetime and (for a saver) the age
 * the money is planned to last to are marked, so "how long does it last?" reads at a glance.
 */
export function LifetimeChart({ path, currentAge, retirementAge, lifeAge, needScale }: Props) {
  const { t } = useI18n();
  const j = t.story.journey;
  // Phones: the plot is about 200px wide for 70-odd years, so the peak's full amount ran into the
  // "Average" label and the first two age ticks touched. Short amounts, wider tick gaps, a narrower axis.
  const narrow = !useMediaQuery("(min-width: 40rem)");
  const config = {
    balance: { label: j.have, color: "var(--primary)" },
    need: { label: j.need, color: "var(--muted-foreground)" },
  } satisfies ChartConfig;
  const { runsOut, peak } = path;
  // The need has the plan's shape (both are a pension for life from the same age), scaled to the 70% goal.
  const points = needScale === null ? path.points : path.points.map((p) => ({ ...p, need: p.balance * needScale }));
  const first = points[0]?.age ?? 0;
  const last = points[points.length - 1]?.age ?? 0;

  // Ticks at the ages that matter, plus every tenth year where there is room.
  const marks = [first, retirementAge, last];
  const gap = narrow ? 10 : 7;
  for (let a = Math.ceil(first / 10) * 10; a < last; a += 10) if (marks.every((m) => Math.abs(m - a) >= gap)) marks.push(a);
  const ticks = [...new Set(marks)].sort((a, b) => a - b);
  const muted = "var(--muted-foreground)";

  return (
    <div className="flex flex-col gap-3">
      {needScale !== null && (
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2 text-xs text-muted-foreground sm:px-0" aria-label={t.units.legend}>
          <li className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full bg-primary" aria-hidden />
            {j.have}
          </li>
          <li className="flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed border-muted-foreground" aria-hidden />
            {j.need}
          </li>
        </ul>
      )}
    <ChartContainer config={config} className="aspect-auto h-52 w-full sm:h-72 lg:h-80">
      <ComposedChart data={points} margin={{ top: 28, right: 12, left: 4, bottom: 0 }} accessibilityLayer>
        <defs>
          <linearGradient id="lifetime-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-balance)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="var(--color-balance)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <ReferenceArea
          x1={retirementAge}
          x2={last}
          fill="var(--muted)"
          fillOpacity={0.6}
          label={{ value: j.retired, position: "insideTop", offset: 8, fill: muted, fontSize: 11 }}
        />
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="age"
          type="number"
          domain={[first, last]}
          ticks={ticks}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(v: number) => t.units.ageTick(v)}
        />
        <YAxis tickLine={false} axisLine={false} width={narrow ? 68 : 76} tickFormatter={(v: number) => formatRupiahCompact(v)} />
        {currentAge > first && (
          <ReferenceLine
            x={currentAge}
            stroke={muted}
            strokeDasharray="4 4"
            label={{ value: t.units.now, position: "insideTopLeft", fill: muted, fontSize: 11 }}
          />
        )}
        {lifeAge < last && (
          <ReferenceLine
            x={lifeAge}
            stroke={muted}
            strokeDasharray="4 4"
            label={{ value: j.average(lifeAge), position: "top", fill: muted, fontSize: 11 }}
          />
        )}
        <ChartTooltip
          cursor={{ stroke: "var(--border)" }}
          content={
            <ChartTooltipContent
              hideIndicator
              labelFormatter={(_, payload) => t.units.age(Math.floor(payload?.[0]?.payload?.age ?? 0))}
              formatter={(value, name) => (
                <div className="flex w-full items-center justify-between gap-4">
                  {needScale !== null && (
                    <span className="text-muted-foreground">{name === "need" ? j.need : j.have}</span>
                  )}
                  <span className="font-mono font-medium text-foreground tabular-nums">{formatRupiahRound(Number(value))}</span>
                </div>
              )}
            />
          }
        />
        <Area
          dataKey="balance"
          type="monotone"
          stroke="var(--color-balance)"
          strokeWidth={2}
          fill="url(#lifetime-fill)"
          isAnimationActive={false}
          activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
        />
        {needScale !== null && (
          <Line
            dataKey="need"
            type="monotone"
            stroke="var(--color-need)"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            dot={false}
            activeDot={{ r: 3, strokeWidth: 2, stroke: "var(--card)" }}
            isAnimationActive={false}
          />
        )}
        <ReferenceDot
          x={retirementAge}
          y={peak}
          r={5}
          fill="var(--color-balance)"
          stroke="var(--card)"
          strokeWidth={2}
          label={{ value: narrow ? formatRupiahCompact(peak) : formatRupiahApprox(peak), position: "top", fill: "var(--foreground)", fontSize: 12, fontWeight: 600 }}
        />
        {runsOut !== null && (
          <ReferenceDot
            x={runsOut}
            y={0}
            r={5}
            fill="var(--color-balance)"
            stroke="var(--card)"
            strokeWidth={2}
            label={{ value: j.runsOut(Math.round(runsOut)), position: "top", fill: "var(--foreground)", fontSize: 11 }}
          />
        )}
      </ComposedChart>
    </ChartContainer>
    </div>
  );
}
