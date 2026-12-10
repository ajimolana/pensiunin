import { useId } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Illustration, type IllustrationName } from "@/components/illustration";
import { InfoTip } from "@/components/info-tip";
import { useI18n } from "@/i18n/context";
import { formatAmountWords, formatInteger, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export function FieldLabel({ htmlFor, label, tip }: { htmlFor?: string; label: string; tip?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1">
      <Label htmlFor={htmlFor}>{label}</Label>
      {tip && <InfoTip label={label}>{tip}</InfoTip>}
    </div>
  );
}

export function FieldError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {children}
    </p>
  );
}

/**
 * − 35 + : easier on a phone than a bare number box, and typing still works.
 * Empty until the visitor answers; − and + start from `start` on the first press.
 */
export function AgeStepper(props: {
  label: string;
  tip?: React.ReactNode;
  value: number | null;
  min: number;
  max: number;
  start: number;
  invalid?: boolean;
  autoFocus?: boolean;
  onChange: (value: number | null) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const clamp = (n: number) => Math.min(props.max, Math.max(props.min, n));
  const step = (delta: number) => props.onChange(props.value === null ? props.start : clamp(props.value + delta));
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id} label={props.label} tip={props.tip} />
      <div className={cn("flex h-12 items-center rounded-lg border bg-card", props.invalid && "border-destructive")}>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          className="h-full w-12 rounded-r-none"
          aria-label={t.quiz.decrease(props.label)}
          disabled={props.value !== null && props.value <= props.min}
          onClick={() => step(-1)}
        >
          <Minus aria-hidden />
        </Button>
        <Input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          autoFocus={props.autoFocus}
          aria-invalid={props.invalid || undefined}
          className="h-full flex-1 rounded-none border-0 bg-transparent text-center text-lg font-medium tabular-nums shadow-none focus-visible:ring-0 aria-invalid:ring-0 md:text-lg dark:bg-transparent"
          value={props.value === null ? "" : String(props.value)}
          onChange={(e) => {
            // No more digits than the highest allowed age or year count has.
            const text = e.target.value.replace(/\D/g, "").slice(0, String(props.max).length);
            props.onChange(text === "" ? null : Number(text));
          }}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          className="h-full w-12 rounded-l-none"
          aria-label={t.quiz.increase(props.label)}
          disabled={props.value !== null && props.value >= props.max}
          onClick={() => step(1)}
        >
          <Plus aria-hidden />
        </Button>
      </div>
    </div>
  );
}

export function MoneyField(props: {
  label: string;
  tip?: React.ReactNode;
  value: number | null;
  invalid?: boolean;
  autoFocus?: boolean;
  onChange: (value: number | null) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const words = props.value === null ? "" : formatAmountWords(props.value);
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id} label={props.label} tip={props.tip} />
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-muted-foreground">
          Rp
        </span>
        <Input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          autoFocus={props.autoFocus}
          placeholder={t.quiz.moneyPlaceholder}
          aria-invalid={props.invalid || undefined}
          aria-describedby={words ? `${id}-words` : undefined}
          className="h-12 pr-28 pl-12 text-lg font-medium tabular-nums md:text-lg"
          value={props.value === null ? "" : formatInteger(props.value)}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 13);
            props.onChange(digits === "" ? null : Number(digits));
          }}
        />
        {/* The amount in words inside the field, so a zero too many or too few shows at once. */}
        {words && (
          <span
            id={`${id}-words`}
            className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-muted-foreground"
          >
            {words}
          </span>
        )}
      </div>
    </div>
  );
}

export function RateField(props: {
  label: string;
  tip?: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={id} label={props.label} tip={props.tip} />
        <span className="text-lg font-semibold tabular-nums">{formatNumber(props.value, 1)}%</span>
      </div>
      <Slider
        id={id}
        min={props.min}
        max={props.max}
        step={props.step}
        value={[props.value]}
        onValueChange={([v]) => props.onChange(Number(v.toFixed(1)))}
        aria-label={props.label}
      />
    </div>
  );
}

/** A big tappable choice card for radio-style answers. */
export function ChoiceCard(props: {
  selected: boolean;
  onSelect: () => void;
  emoji?: IllustrationName;
  title: string;
  text?: string;
  aside?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={props.selected}
      onClick={props.onSelect}
      className={cn(
        "flex w-full items-center gap-4 rounded-2xl border bg-card p-4 text-left transition-all outline-none hover:border-primary/40 hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99]",
        props.selected && "border-primary bg-brand-soft/60 ring-1 ring-primary hover:bg-brand-soft/60",
      )}
    >
      {props.emoji && (
        <Illustration name={props.emoji} className="size-11" />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2 font-semibold">
          {props.title}
        </span>
        {props.text && <span className="text-sm text-muted-foreground">{props.text}</span>}
        {props.aside && <span className="pt-0.5 text-sm font-semibold tabular-nums">{props.aside}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-input transition-colors",
          props.selected && "border-primary bg-primary text-primary-foreground",
        )}
      >
        {props.selected && <Check className="size-3.5" strokeWidth={3} />}
      </span>
    </button>
  );
}
