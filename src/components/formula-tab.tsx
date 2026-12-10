import { Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tex } from "@/components/tex";
import { METHODS, type Method, type ValuationResult } from "@/engine/valuation";
import { formatPercent, formatRupiah, tex, texRate } from "@/lib/format";
import { METHOD_COLOR, METHOD_INFO } from "@/lib/methods";
import { useI18n } from "@/i18n/context";

const raw = String.raw;

const texInline = (s: string) => <Tex inline>{s}</Tex>;
/** Rupiah amounts in whole rupiah; the card's result line keeps the cents. */
const money = (v: number) => tex(v, 0);
/** Commutation values and annuity factors: four decimals are enough to follow the arithmetic. */
const fac = (v: number) => tex(v, 4);

export function FormulaTab({ result }: { result: ValuationResult }) {
  const { t } = useI18n();
  const f = t.formula;
  const { input, now, D, N } = result;
  const { entryAge: e, valuationAge: x, retirementAge: r } = input;
  const pvfb = (age: number | string) => raw`{}^{${r}}(\mathrm{PVFB})_{${age}}`;
  const annuityEntry = (N.entry - N.retirement) / D.entry;
  const annuityEntryToNow = (N.entry - N.now) / D.entry;
  const lifeAnnuity = N.retirement / D.retirement;
  const accruedNow = now.al.puc;
  const aNow = raw`\ddot{a}_{${x}:\overline{${r - x}}|}`;

  return (
    <div className="flex flex-col gap-6">
      <Alert>
        <Info aria-hidden />
        <AlertDescription>
          {f.assumptions(texInline, {
            i: formatPercent(input.interestRate),
            s: formatPercent(input.salaryIncrease),
            sex: t.sex[input.sex],
            e,
            x,
            r,
          })}
        </AlertDescription>
      </Alert>

      <Step n={1} title={f.benefitTitle} symbol="B_r" value={result.benefit}>
        {result.salaryBeforeRetirement === null ? (
          <>
            <p className="text-sm text-muted-foreground">{f.targetNote}</p>
            <Tex>{raw`B_{${r}} = 12 \times ${money(result.monthlyBenefit)} = ${money(result.benefit)}`}</Tex>
          </>
        ) : (
          <>
            <Caption>{f.salaryCaption}</Caption>
            <Tex>{raw`S_{r-1} = S_x \times (1+s)^{r-x-1}`}</Tex>
            <Tex>
              {raw`S_{${r - 1}} = ${money(input.salary)} \times (1 + ${texRate(input.salaryIncrease)})^{${r}-${x}-1} = ${money(result.salaryBeforeRetirement)}`}
            </Tex>
            <Caption>{f.benefitCaption}</Caption>
            <Tex>{raw`B_r = k \times (r - e) \times S_{r-1}`}</Tex>
            <Tex>
              {raw`B_{${r}} = ${texRate(input.accrualRate)} \times (${r} - ${e}) \times ${money(result.salaryBeforeRetirement)} = ${money(result.benefit)}`}
            </Tex>
          </>
        )}
        <Caption>{f.monthlyCaption}</Caption>
        <Tex>{raw`\frac{B_{${r}}}{12} = ${money(result.monthlyBenefit)}`}</Tex>
      </Step>

      <Step n={2} title={f.lumpTitle(r)} symbol={raw`B_r\,\ddot{a}_r^{(12)}`} value={result.lumpSum}>
        <p className="text-sm text-muted-foreground">{f.lumpNote}</p>
        <Tex>{raw`\ddot{a}_r^{(12)} \approx \frac{N_r}{D_r} - \frac{11}{24}`}</Tex>
        <Tex>
          {raw`\ddot{a}_{${r}}^{(12)} = \frac{${fac(N.retirement)}}{${fac(D.retirement)}} - \frac{11}{24} = ${fac(lifeAnnuity)} - ${fac(11 / 24)} = ${fac(result.retirementAnnuity)}`}
        </Tex>
        <Tex>{raw`B_{${r}}\,\ddot{a}_{${r}}^{(12)} = ${money(result.benefit)} \times ${fac(result.retirementAnnuity)} = ${money(result.lumpSum)}`}</Tex>
      </Step>

      <Step n={3} title={f.pvfbTitle(x)} symbol={raw`{}^{r}(\mathrm{PVFB})_x`} value={result.pvfbNow}>
        <Tex>{raw`{}^{r}(\mathrm{PVFB})_x = B_r\,\ddot{a}_r^{(12)} \times \frac{D_r}{D_x}`}</Tex>
        <Tex>
          {raw`${pvfb(x)} = ${money(result.lumpSum)} \times \frac{${fac(D.retirement)}}{${fac(D.now)}} = ${money(result.pvfbNow)}`}
        </Tex>
      </Step>

      <Step n={4} title={f.ncTitle(x)} symbol="(\mathrm{NC})_x">
        <MethodTabs
          values={now.nc}
          render={{
            ean: (
              <>
                <p className="text-sm text-muted-foreground">{f.eanNote}</p>
                <Tex>{raw`{}^{\mathrm{EAN}\,r}(\mathrm{NC}) = \frac{{}^{r}(\mathrm{PVFB})_e}{\ddot{a}_{e:\overline{r-e}|}}, \qquad \ddot{a}_{e:\overline{r-e}|} = \frac{N_e - N_r}{D_e}`}</Tex>
                <Tex>
                  {raw`${pvfb(e)} = ${money(result.lumpSum)} \times \frac{${fac(D.retirement)}}{${fac(D.entry)}} = ${money(result.pvfbEntry)}`}
                </Tex>
                <Tex>
                  {raw`\ddot{a}_{${e}:\overline{${r - e}}|} = \frac{${fac(N.entry)} - ${fac(N.retirement)}}{${fac(D.entry)}} = ${fac(annuityEntry)}`}
                </Tex>
                <Tex>
                  {raw`{}^{\mathrm{EAN}\,${r}}(\mathrm{NC}) = \frac{${money(result.pvfbEntry)}}{${fac(annuityEntry)}} = ${money(now.nc.ean)}`}
                </Tex>
              </>
            ),
            aan: (
              <>
                <p className="text-sm text-muted-foreground">{f.aanNote}</p>
                <Tex>{raw`{}^{\mathrm{AAN}\,r}(\mathrm{NC}) = \frac{{}^{r}(\mathrm{PVFB})_x - \frac{x-e}{r-e}\,{}^{r}(\mathrm{PVFB})_x}{\ddot{a}_{x:\overline{r-x}|}}`}</Tex>
                <Tex>
                  {raw`${aNow} = \frac{${fac(N.now)} - ${fac(N.retirement)}}{${fac(D.now)}} = ${fac(result.annuityNow)}`}
                </Tex>
                <Tex>
                  {raw`{}^{\mathrm{AAN}\,${r}}(\mathrm{NC}) = \frac{${money(result.pvfbNow)} - ${money(accruedNow)}}{${fac(result.annuityNow)}} = ${money(now.nc.aan)}`}
                </Tex>
              </>
            ),
            puc: (
              <>
                <Tex>{raw`{}^{\mathrm{PUC}\,r}(\mathrm{NC})_x = \frac{{}^{r}(\mathrm{PVFB})_x}{r - e}`}</Tex>
                <Tex>
                  {raw`{}^{\mathrm{PUC}\,${r}}(\mathrm{NC})_{${x}} = \frac{${money(result.pvfbNow)}}{${r} - ${e}} = ${money(now.nc.puc)}`}
                </Tex>
              </>
            ),
          }}
        />
      </Step>

      <Step n={5} title={f.alTitle(x)} symbol="(\mathrm{AL})_x">
        <MethodTabs
          values={now.al}
          render={{
            ean: (
              <>
                <Tex>{raw`{}^{\mathrm{EAN}\,r}(\mathrm{AL})_x = \frac{(N_e - N_x)/D_e}{(N_e - N_r)/D_e} \times {}^{r}(\mathrm{PVFB})_x`}</Tex>
                <Tex>
                  {raw`\frac{${fac(N.entry)} - ${fac(N.now)}}{${fac(D.entry)}} = ${fac(annuityEntryToNow)}, \qquad \frac{${fac(N.entry)} - ${fac(N.retirement)}}{${fac(D.entry)}} = ${fac(annuityEntry)}`}
                </Tex>
                <Tex>
                  {raw`{}^{\mathrm{EAN}\,${r}}(\mathrm{AL})_{${x}} = \frac{${fac(annuityEntryToNow)}}{${fac(annuityEntry)}} \times ${money(result.pvfbNow)} = ${money(now.al.ean)}`}
                </Tex>
              </>
            ),
            aan: (
              <>
                <Tex>{raw`{}^{\mathrm{AAN}\,r}(\mathrm{AL})_x = {}^{r}(\mathrm{PVFB})_x - {}^{\mathrm{AAN}\,r}(\mathrm{NC}) \times \ddot{a}_{x:\overline{r-x}|} = \frac{x-e}{r-e}\,{}^{r}(\mathrm{PVFB})_x`}</Tex>
                <Tex>
                  {raw`{}^{\mathrm{AAN}\,${r}}(\mathrm{AL})_{${x}} = ${money(result.pvfbNow)} - ${money(now.nc.aan)} \times ${fac(result.annuityNow)} = ${money(now.al.aan)}`}
                </Tex>
              </>
            ),
            puc: (
              <>
                <Tex>{raw`{}^{\mathrm{PUC}\,r}(\mathrm{AL})_x = \frac{x - e}{r - e} \times {}^{r}(\mathrm{PVFB})_x`}</Tex>
                <Tex>
                  {raw`{}^{\mathrm{PUC}\,${r}}(\mathrm{AL})_{${x}} = \frac{${x} - ${e}}{${r} - ${e}} \times ${money(result.pvfbNow)} = ${money(now.al.puc)}`}
                </Tex>
              </>
            ),
          }}
        />
      </Step>
    </div>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return <p className="mt-2 text-sm font-medium first:mt-0">{children}</p>;
}

function Step(props: { n: number; title: string; symbol: string; value?: number; children: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            {props.n}
          </span>
          <CardTitle className="flex flex-wrap items-baseline gap-x-2">
            {props.title}
            <span className="text-muted-foreground">
              <Tex inline>{props.symbol}</Tex>
            </span>
          </CardTitle>
        </div>
        {props.value !== undefined && (
          <CardDescription className="text-right">
            <span className="block text-xs">{t.formula.result}</span>
            <span className="text-lg font-semibold text-foreground tabular-nums">{formatRupiah(props.value)}</span>
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="min-w-0">{props.children}</CardContent>
    </Card>
  );
}

function MethodTabs({ values, render }: { values: Record<Method, number>; render: Record<Method, React.ReactNode> }) {
  return (
    <Tabs defaultValue="ean" className="min-w-0">
      <TabsList className="h-auto flex-wrap">
        {METHODS.map((m) => (
          <TabsTrigger key={m} value={m} className="gap-2">
            <span className="size-2 rounded-[2px]" style={{ background: METHOD_COLOR[m] }} aria-hidden />
            {METHOD_INFO[m].short}
            <span className="text-muted-foreground tabular-nums">{formatRupiah(values[m])}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {METHODS.map((m) => (
        <TabsContent key={m} value={m} className="min-w-0 pt-2">
          {render[m]}
        </TabsContent>
      ))}
    </Tabs>
  );
}
