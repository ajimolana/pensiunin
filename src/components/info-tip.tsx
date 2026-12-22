import { CircleHelp } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useI18n } from "@/i18n/context";

/** A small "?" that explains a term; `bare` leaves the label out of the popover, when it sits right beside it. A popover, not a tooltip, so it also opens with a tap on a phone. */
export function InfoTip({ label, bare, children }: { label: string; bare?: boolean; children: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <Popover>
      <PopoverTrigger
        type="button"
        className="inline-flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        aria-label={`${t.quiz.explain}: ${label}`}
      >
        <CircleHelp className="size-3.5" aria-hidden />
      </PopoverTrigger>
      <PopoverContent className="w-72 text-sm leading-relaxed" side="top" collisionPadding={12}>
        {!bare && <p className="mb-1 font-medium">{label}</p>}
        <div className="text-muted-foreground">{children}</div>
      </PopoverContent>
    </Popover>
  );
}
