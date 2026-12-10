import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis, usePlotArea, useYAxisScale } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { METHODS, type Method, type YearRow } from "@/engine/valuation";
import { useI18n } from "@/i18n/context";
import { formatRupiah, formatRupiahCompact } from "@/lib/format";
import { METHOD_CHART_CONFIG, METHOD_COLOR, METHOD_INFO } from "@/lib/methods";

interface Props {
  rows: YearRow[];
  metric: "nc" | "al";
  valuationAge: number;
}

const LABEL_GAP = 14;

export function MethodChart({ rows, metric, valuationAge }: Props) {
  const { t } = useI18n();
  const data = rows.map((row) => ({ age: row.age, ...row[metric] }));
  const first = rows[0]?.age ?? 0;
  const last = rows[rows.length - 1]?.age ?? 0;
  const ticks = [first];
  for (let a = Math.ceil((first + 1) / 5) * 5; a < last; a += 5) if (a - first >= 3 && last - a >= 3) ticks.push(a);
  if (last !== first) ticks.push(last);
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label={t.units.legend}>
        {METHODS.map((m) => (
          <li key={m} className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded-full" style={{ background: METHOD_COLOR[m] }} aria-hidden />
            {METHOD_INFO[m].name} ({METHOD_INFO[m].short})
          </li>
        ))}
      </ul>
      <ChartContainer config={METHOD_CHART_CONFIG} className="aspect-auto h-72 w-full">
        <LineChart data={data} margin={{ top: 12, right: 44, left: 4, bottom: 0 }} accessibilityLayer>
          <CartesianGrid vertical={false} strokeDasharray="0" />
          <XAxis
            dataKey="age"
            type="number"
            domain={["dataMin", "dataMax"]}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            allowDecimals={false}
            ticks={ticks}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={76}
            tickFormatter={(v: number) => formatRupiahCompact(v)}
          />
          <ReferenceLine
            x={valuationAge}
            stroke="var(--muted-foreground)"
            strokeDasharray="4 4"
            label={{ value: `x = ${valuationAge}`, position: "insideTopLeft", fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <ChartTooltip
            cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) => t.units.age(payload?.[0]?.payload?.age)}
                formatter={(value, name) => (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <span
                        className="size-2.5 rounded-[2px]"
                        style={{ background: METHOD_COLOR[name as Method] }}
                        aria-hidden
                      />
                      {METHOD_INFO[name as Method].short}
                    </span>
                    <span className="font-mono font-medium text-foreground tabular-nums">
                      {formatRupiah(Number(value))}
                    </span>
                  </div>
                )}
              />
            }
          />
          {METHODS.map((m) => (
            <Line
              key={m}
              dataKey={m}
              type="monotone"
              stroke={METHOD_COLOR[m]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
              isAnimationActive={false}
            />
          ))}
          <EndLabels last={data[data.length - 1] as Record<Method, number> | undefined} />
        </LineChart>
      </ChartContainer>
    </div>
  );
}

/** Names each line at its right end, nudged apart so close lines never overlap. */
function EndLabels({ last }: { last: Record<Method, number> | undefined }) {
  const scale = useYAxisScale();
  const plot = usePlotArea();
  if (!scale || !plot || !last) return null;
  const labels = METHODS.map((m) => ({ m, y: Number(scale(last[m])) })).sort((a, b) => a.y - b.y);
  for (let k = 1; k < labels.length; k++) {
    labels[k].y = Math.max(labels[k].y, labels[k - 1].y + LABEL_GAP);
  }
  return (
    <g aria-hidden>
      {labels.map(({ m, y }) => (
        <text
          key={m}
          x={plot.x + plot.width + 6}
          y={y}
          dominantBaseline="middle"
          fontSize={11}
          fontWeight={500}
          fill="var(--foreground)"
        >
          {METHOD_INFO[m].short}
        </text>
      ))}
    </g>
  );
}
