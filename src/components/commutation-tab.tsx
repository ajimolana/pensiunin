import { useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tex } from "@/components/tex";
import type { ValuationResult } from "@/engine/valuation";
import { formatNumber, formatPercent } from "@/lib/format";
import { useI18n } from "@/i18n/context";

const COLUMNS = [
  { key: "qx", symbol: "q_x" },
  { key: "px", symbol: "p_x", formula: "p_x = 1 - q_x" },
  { key: "lx", symbol: "l_x", formula: "l_x = l_{x-1}\\,p_{x-1}" },
  { key: "Dx", symbol: "D_x", formula: "D_x = v^x\\,l_x" },
  { key: "Nx", symbol: "N_x", formula: "N_x = D_x + D_{x+1} + \\dots + D_\\omega" },
] as const;

const texInline = (s: string) => <Tex inline>{s}</Tex>;

export function CommutationTab({ result }: { result: ValuationResult }) {
  const { t } = useI18n();
  const text = t.commutation;
  const { entryAge: e, valuationAge: x, retirementAge: r, sex, interestRate } = result.input;
  const scroller = useRef<HTMLDivElement>(null);
  const entryRow = useRef<HTMLTableRowElement>(null);

  // Open the table at the entry age rather than at age 0.
  useEffect(() => {
    const box = scroller.current;
    const row = entryRow.current;
    if (box && row) box.scrollTop = row.offsetTop - row.clientHeight * 2;
  }, [e]);

  const marks = new Map<number, string[]>();
  for (const [age, label] of [
    [e, "e"],
    [x, "x"],
    [r, "r"],
  ] as const) {
    marks.set(age, [...(marks.get(age) ?? []), label]);
  }

  return (
    <div className="grid gap-6 @5xl:grid-cols-[minmax(0,1fr)_20rem]">
      <Card className="order-2 xl:order-1">
        <CardHeader>
          <CardTitle>{text.title}</CardTitle>
          <CardDescription>{text.desc({ sex: t.sex[sex], rate: formatPercent(interestRate) })}</CardDescription>
        </CardHeader>
        <CardContent>
          <div ref={scroller} className="max-h-[36rem] overflow-auto rounded-md border">
            <Table containerClassName="overflow-visible">
              <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_var(--border)]">
                <TableRow className="hover:bg-transparent">
                  <TableHead>
                    <Tex inline>x</Tex>
                  </TableHead>
                  {COLUMNS.map((c) => (
                    <TableHead key={c.symbol} className="text-right">
                      <Tex inline>{c.symbol}</Tex>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="tabular-nums">
                {result.commutation.map((row) => {
                  const labels = marks.get(row.x);
                  return (
                    <TableRow
                      key={row.x}
                      ref={row.x === e ? entryRow : undefined}
                      data-state={labels ? "selected" : undefined}
                    >
                      <TableCell className="whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          {row.x}
                          {labels?.map((l) => (
                            <Badge key={l} variant="outline" className="h-4 px-1 font-serif text-[10px] italic">
                              {l}
                            </Badge>
                          ))}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">{formatNumber(row.qx, 5)}</TableCell>
                      <TableCell className="text-right">{formatNumber(row.px, 5)}</TableCell>
                      <TableCell className="text-right">{formatNumber(row.lx, 2)}</TableCell>
                      <TableCell className="text-right">{formatNumber(row.Dx, 2)}</TableCell>
                      <TableCell className="text-right">{formatNumber(row.Nx, 2)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card className="order-1 h-fit xl:order-2">
        <CardHeader>
          <CardTitle>{text.legendTitle}</CardTitle>
          <CardDescription>{text.legendDesc(texInline)}</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col gap-4 text-sm">
            {COLUMNS.map((c) => (
              <div key={c.symbol} className="flex flex-col gap-1">
                <dt className="font-medium">
                  <Tex inline>{c.symbol}</Tex>: {text.columns[c.key].name}
                </dt>
                <dd className="text-muted-foreground">{text.columns[c.key].desc(texInline)}</dd>
                {"formula" in c && (
                  <dd className="text-muted-foreground">
                    <Tex inline>{c.formula}</Tex>
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
