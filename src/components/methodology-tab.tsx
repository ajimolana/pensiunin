import { useI18n } from "@/i18n/context";

/**
 * The modelling choices behind the numbers, in words: the formulas themselves are in the
 * Formulas section, so they are not repeated here.
 */
export function MethodologyTab() {
  const { t } = useI18n();
  return (
    <div className="grid gap-x-10 gap-y-6 @3xl:grid-cols-3">
      {t.methodology.groups.map((group) => (
        <section key={group.title} className="flex min-w-0 flex-col gap-3">
          <h3 className="font-semibold">{group.title}</h3>
          <dl className="flex flex-col gap-3">
            {group.items.map((item) => (
              <div key={item.title} className="flex flex-col gap-0.5">
                <dt className="text-sm font-medium">{item.title}</dt>
                <dd className="text-sm text-pretty text-muted-foreground">{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
