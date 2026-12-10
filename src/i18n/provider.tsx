import { useEffect, useMemo, useState } from "react";
import { setFormatLang, type Lang } from "@/lib/format";
import { I18nContext } from "./context";
import { en } from "./en";
import { id } from "./id";

const STORAGE_KEY = "pensiunin:lang";
const DICTS = { id, en };

function initialLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY);
  // English by default; a visitor who switches to Indonesian keeps it on the next visit.
  return saved === "id" ? "id" : "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const first = initialLang();
    setFormatLang(first);
    return first;
  });

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      t: DICTS[lang],
      setLang: (next: Lang) => {
        // Formatters read this module-level setting, so set it before the re-render.
        setFormatLang(next);
        localStorage.setItem(STORAGE_KEY, next);
        setLangState(next);
      },
    }),
    [lang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
