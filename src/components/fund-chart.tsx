import { Area, AreaChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { useI18n } from "@/i18n/context";
import { formatRupiahCompact, formatRupiahRound } from "@/lib/format";

/** One series, so no legend: the card title names it. */
export function FundChart({ points, currentAge }: { points: { age: number; balance: number }[]; currentAge: number }) {
  const { t } = useI18n();
  const config = { balance: { label: t.units.fund, color: "var(--primary)" } } satisfies ChartConfig;
  const first = points[0]?.age ?? 0;
  const last = points[points.length - 1]?.age ?? 0;
  const ticks = [first];
  for (let a = Math.ceil((first + 1) / 5) * 5; a < last; a += 5) if (a - first >= 3 && last - a >= 3) ticks.push(a);
  if (last !== first) ticks.push(last);

  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <AreaChart data={points} margin={{ top: 16, right: 12, left: 4, bottom: 0 }} accessibilityLayer>
        <defs>
          <linearGradient id="fund-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-balance)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="var(--color-balance)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="age"
          type="number"
          domain={["dataMin", "dataMax"]}
          ticks={ticks}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(v: number) => t.units.ageTick(v)}
        />
        <YAxis tickLine={false} axisLine={false} width={76} tickFormatter={(v: number) => formatRupiahCompact(v)} />
        {currentAge > first && (
          <ReferenceLine
            x={currentAge}
            stroke="var(--muted-foreground)"
            strokeDasharray="4 4"
            label={{ value: t.units.now, position: "insideTopLeft", fill: "var(--muted-foreground)", fontSize: 11 }}
          />
        )}
        <ChartTooltip
          cursor={{ stroke: "var(--border)" }}
          content={
            <ChartTooltipContent
              hideIndicator
              labelFormatter={(_, payload) => t.units.age(payload?.[0]?.payload?.age)}
              formatter={(value) => (
                <span className="font-mono font-medium text-foreground tabular-nums">{formatRupiahRound(Number(value))}</span>
              )}
            />
          }
        />
        <Area
          dataKey="balance"
          type="monotone"
          stroke="var(--color-balance)"
          strokeWidth={2}
          fill="url(#fund-fill)"
          isAnimationActive={false}
          activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
        />
      </AreaChart>
    </ChartContainer>
  );
}
