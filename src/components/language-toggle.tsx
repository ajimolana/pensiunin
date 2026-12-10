import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/i18n/context";
import type { Lang } from "@/lib/format";

/** EN | ID switch in the header. Short codes so it fits on a phone. */
export function LanguageToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <ToggleGroup
      type="single"
      size="sm"
      value={lang}
      onValueChange={(v) => v && setLang(v as Lang)}
      aria-label={t.app.language}
      spacing={0.5}
      // A pill inside a pill, 2px in, so the inner corners follow the outer ones; equal widths for both codes.
      className="rounded-full border p-0.5 data-[size=sm]:rounded-full"
    >
      <ToggleGroupItem value="en" lang="en" aria-label="English" className="relative h-7 w-9 rounded-full px-0 text-xs font-medium after:absolute after:-inset-y-2 after:inset-x-0">
        EN
      </ToggleGroupItem>
      <ToggleGroupItem value="id" lang="id" aria-label="Bahasa Indonesia" className="relative h-7 w-9 rounded-full px-0 text-xs font-medium after:absolute after:-inset-y-2 after:inset-x-0">
        ID
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
