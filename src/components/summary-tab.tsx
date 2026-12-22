import { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MethodChart } from "@/components/method-chart";
import { METHODS, type Method, type ValuationResult } from "@/engine/valuation";
import { useI18n } from "@/i18n/context";
import { formatNumber, formatRupiah, formatRupiahRound } from "@/lib/format";
import { METHOD_COLOR, METHOD_INFO } from "@/lib/methods";
import { cn } from "@/lib/utils";

/**
 * The three methods side by side. Kept short for phones: the three base values share one panel,
 * each method is a compact card (the descriptions live in Methodology), and one chart switches
 * between contribution and liability instead of two charts stacked.
 */
export function SummaryTab({ result }: { result: ValuationResult }) {
  const { t } = useI18n();
  const d = t.detail;
  const { input, now } = result;
  const { entryAge: e, valuationAge: x, retirementAge: r } = input;

  return (
    <div className="flex flex-col gap-6">
      {e === x && (
        <Alert>
          <Info aria-hidden />
          <AlertDescription>{d.sameAgeNote(x)}</AlertDescription>
        </Alert>
      )}

      <dl className="grid divide-y rounded-2xl border @3xl:grid-cols-3 @3xl:divide-x @3xl:divide-y-0">
        <Stat
          label={d.benefitYear}
          symbol="Bᵣ"
          value={formatRupiahRound(result.benefit)}
          note={d.benefitYearNote({ monthly: formatRupiahRound(result.monthlyBenefit), r })}
        />
        <Stat
          label={d.lumpAt(r)}
          symbol="Bᵣ·äᵣ⁽¹²⁾"
          value={formatRupiahRound(result.lumpSum)}
          note={d.lumpNote(formatNumber(result.retirementAnnuity, 4))}
        />
        <Stat label={d.pvfbAt(x)} symbol="PVFB" value={formatRupiahRound(result.pvfbNow)} note={d.pvfbNote(r)} />
      </dl>

      <section aria-labelledby="methods-heading" className="flex flex-col gap-3">
        <h4 id="methods-heading" className="text-sm font-medium text-muted-foreground">
          {d.compareHeading(x)}
        </h4>
        <div className="grid gap-3 @3xl:grid-cols-3">
          {METHODS.map((m) => (
            <Card key={m} className="relative gap-3 overflow-hidden py-5">
              <div className="absolute inset-x-0 top-0 h-1" style={{ background: METHOD_COLOR[m] }} aria-hidden />
              <CardHeader className="px-5">
                <CardTitle className="text-base">
                  {METHOD_INFO[m].name} <span className="text-muted-foreground">({METHOD_INFO[m].short})</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 px-5">
                <div className="grid grid-cols-2 gap-3">
                  <Figure label={d.nc} value={formatRupiahRound(now.nc[m])} />
                  <Figure label={d.al} value={formatRupiahRound(now.al[m])} />
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-t pt-3 text-sm">
                  <span className="text-muted-foreground">{d.future({ x, last: r - 1 })}</span>
                  <span className="font-medium tabular-nums">{formatRupiahRound(result.futureContributions[m])}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <ByAge result={result} />
      <YearTable result={result} />
    </div>
  );
}

function Stat({ label, symbol, value, note }: { label: string; symbol: string; value: string; note: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 p-4">
      <dt className="text-xs text-muted-foreground">
        {label} <span className="font-serif italic">({symbol})</span>
      </dt>
      <dd className="text-xl font-semibold tracking-tight tabular-nums">{value}</dd>
      <dd className="text-xs text-muted-foreground">{note}</dd>
    </div>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  );
}

/** One chart, switched between the yearly contribution and the liability, with what it shows under it. */
function ByAge({ result }: { result: ValuationResult }) {
  const { t } = useI18n();
  const d = t.detail;
  const [metric, setMetric] = useState<"nc" | "al">("nc");
  const { rows, now, input } = result;
  const x = input.valuationAge;
  const first = rows[0];
  const last = rows[rows.length - 1];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 @xl:flex-row @xl:items-start @xl:justify-between">
        <div className="flex flex-col gap-1.5">
          <CardTitle>{d.byAge[metric].title}</CardTitle>
          <CardDescription>{d.byAge[metric].text(x)}</CardDescription>
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-1 rounded-2xl bg-muted p-1" role="radiogroup" aria-label={d.byAge.label}>
          {(["nc", "al"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={metric === m}
              onClick={() => setMetric(m)}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-semibold text-muted-foreground transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                metric === m && "bg-card text-foreground ring-1 ring-border",
              )}
            >
              {d.byAge[m].short}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <MethodChart rows={rows} metric={metric} valuationAge={x} />
        <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>
            {d.pattern({
              ean: formatRupiahRound(now.nc.ean),
              aan: formatRupiahRound(now.nc.aan),
              x,
              pucFrom: formatRupiahRound(first.nc.puc as number),
              pucTo: formatRupiahRound(last.nc.puc as number),
            })}
          </li>
          <li>{d.sameFund}</li>
        </ul>
      </CardContent>
    </Card>
  );
}

function YearTable({ result }: { result: ValuationResult }) {
  const { t } = useI18n();
  const x = result.input.valuationAge;
  const scroller = useRef<HTMLDivElement>(null);
  const highlighted = useRef<HTMLTableRowElement>(null);

  // Keep the valuation-age row in view inside the scroll box.
  useEffect(() => {
    const box = scroller.current;
    const row = highlighted.current;
    if (box && row) box.scrollTop = row.offsetTop - box.clientHeight / 2 + row.clientHeight / 2;
  }, [x]);

  const head = (label: string, m?: Method) => (
    <TableHead key={label} className="text-right whitespace-nowrap">
      <span className="inline-flex items-center gap-1.5">
        {m && <span className="size-2 rounded-[2px]" style={{ background: METHOD_COLOR[m] }} aria-hidden />}
        {label}
      </span>
    </TableHead>
  );
  const cell = (value: number | null) => (value === null ? "–" : formatRupiah(value));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.detail.tableTitle}</CardTitle>
        <CardDescription>
          {t.detail.tableDesc({ e: result.input.entryAge, last: result.input.retirementAge - 1, x })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div ref={scroller} className="relative max-h-[28rem] overflow-auto rounded-md border">
          <Table containerClassName="overflow-visible">
            <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_var(--border)]">
              <TableRow className="hover:bg-transparent">
                <TableHead>{t.detail.age}</TableHead>
                {head("PVFB")}
                {METHODS.map((m) => head(`NC ${METHOD_INFO[m].short}`, m))}
                {METHODS.map((m) => head(`AL ${METHOD_INFO[m].short}`, m))}
              </TableRow>
            </TableHeader>
            <TableBody className="tabular-nums">
              {result.rows.map((row) => {
                const active = row.age === x;
                return (
                  <TableRow
                    key={row.age}
                    ref={active ? highlighted : undefined}
                    data-state={active ? "selected" : undefined}
                    className={cn(active && "font-medium")}
                  >
                    <TableCell>{row.age}</TableCell>
                    <TableCell className="text-right">{formatRupiah(row.pvfb)}</TableCell>
                    {METHODS.map((m) => (
                      <TableCell key={`nc-${m}`} className="text-right">
                        {cell(row.nc[m])}
                      </TableCell>
                    ))}
                    {METHODS.map((m) => (
                      <TableCell key={`al-${m}`} className="text-right">
                        {cell(row.al[m])}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
