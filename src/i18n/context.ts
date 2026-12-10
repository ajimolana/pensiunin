import { createContext, useContext } from "react";
import type { Lang } from "@/lib/format";
import type { Dict } from "./id";

export interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dict;
}

export const I18nContext = createContext<I18n | null>(null);

export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <LanguageProvider>");
  return value;
}
