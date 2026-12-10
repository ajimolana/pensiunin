import { useEffect, useRef } from "react";
import { Award, Info, Landmark, Lightbulb, Wallet } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MethodChart } from "@/components/method-chart";
import { METHODS, type Method, type ValuationResult } from "@/engine/valuation";
import { useI18n } from "@/i18n/context";
import { formatNumber, formatRupiah } from "@/lib/format";
import { METHOD_COLOR, METHOD_INFO } from "@/lib/methods";
import { cn } from "@/lib/utils";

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

      <div className="grid gap-4 @3xl:grid-cols-3">
        <StatCard
          icon={Award}
          label={d.benefitYear}
          symbol="Bᵣ"
          value={formatRupiah(result.benefit)}
          note={d.benefitYearNote({ monthly: formatRupiah(result.monthlyBenefit), r })}
        />
        <StatCard
          icon={Wallet}
          label={d.lumpAt(r)}
          symbol="Bᵣ·äᵣ⁽¹²⁾"
          value={formatRupiah(result.lumpSum)}
          note={d.lumpNote(formatNumber(result.retirementAnnuity, 4))}
        />
        <StatCard
          icon={Landmark}
          label={d.pvfbAt(x)}
          symbol="PVFB"
          value={formatRupiah(result.pvfbNow)}
          note={d.pvfbNote(r)}
        />
      </div>

      <section aria-labelledby="methods-heading" className="flex flex-col gap-3">
        <h2 id="methods-heading" className="text-sm font-medium text-muted-foreground">
          {d.compareHeading(x)}
        </h2>
        <div className="grid gap-4 @3xl:grid-cols-3">
          {METHODS.map((m) => (
            <Card key={m} className="relative gap-4 overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1" style={{ background: METHOD_COLOR[m] }} aria-hidden />
              <CardHeader>
                <CardTitle>
                  {METHOD_INFO[m].name} <span className="text-muted-foreground">({METHOD_INFO[m].short})</span>
                </CardTitle>
                <CardDescription>{t.methods[m]}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <Figure label={d.nc} value={formatRupiah(now.nc[m])} />
                <Figure label={d.al} value={formatRupiah(now.al[m])} />
                <div className="mt-1 border-t pt-3">
                  <Figure
                    label={d.future({ x, last: r - 1 })}
                    value={formatRupiah(result.futureContributions[m])}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid gap-4 @5xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{d.ncChartTitle}</CardTitle>
            <CardDescription>{d.ncChartDesc(x)}</CardDescription>
          </CardHeader>
          <CardContent>
            <MethodChart rows={result.rows} metric="nc" valuationAge={x} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{d.alChartTitle}</CardTitle>
            <CardDescription>{d.alChartDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <MethodChart rows={result.rows} metric="al" valuationAge={x} />
          </CardContent>
        </Card>
      </div>

      <Interpretation result={result} />
      <YearTable result={result} />
    </div>
  );
}

function StatCard(props: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  symbol?: string;
  value: string;
  note: string;
}) {
  const Icon = props.icon;
  return (
    <Card className="gap-2">
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          <Icon className="size-4" />
          {props.label}
          {props.symbol && <span className="font-serif italic">({props.symbol})</span>}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        <p className="text-2xl font-semibold tracking-tight tabular-nums">{props.value}</p>
        <p className="text-xs text-muted-foreground">{props.note}</p>
      </CardContent>
    </Card>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-lg font-semibold tabular-nums">{value}</span>
    </div>
  );
}

function ranked(join: (a: React.ReactNode, b: React.ReactNode, c: React.ReactNode) => React.ReactNode, value: (m: Method) => number, order: "asc" | "desc") {
  const sorted = [...METHODS].sort((a, b) => (order === "asc" ? value(a) - value(b) : value(b) - value(a)));
  const parts = sorted.map((m) => (
    <strong key={m}>
      {METHOD_INFO[m].short} ({formatRupiah(value(m))})
    </strong>
  ));
  return join(parts[0], parts[1], parts[2]);
}

function Interpretation({ result }: { result: ValuationResult }) {
  const { t } = useI18n();
  const d = t.detail;
  const rank = (value: (m: Method) => number, order: "asc" | "desc") => ranked(d.ranked, value, order);
  const { rows, now, futureContributions, input } = result;
  const first = rows[0];
  const last = rows[rows.length - 1];
  const x = input.valuationAge;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="size-4 text-muted-foreground" aria-hidden />
          {d.interpretTitle}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-3 text-sm leading-relaxed">
          <li>
            {d.pattern({
              ean: formatRupiah(now.nc.ean),
              aan: formatRupiah(now.nc.aan),
              x,
              pucFrom: formatRupiah(first.nc.puc as number),
              pucTo: formatRupiah(last.nc.puc as number),
            })}
          </li>
          <li>{d.alNow(x, rank((m) => now.al[m], "desc"))}</li>
          <li>{d.ncNow(x, rank((m) => now.nc[m], "asc"))}</li>
          <li>{d.futureTotal(rank((m) => futureContributions[m], "asc"))}</li>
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
