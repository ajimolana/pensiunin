import katex from "katex";
import "katex/dist/katex.min.css";

/** Renders TeX with KaTeX. Display math by default; pass inline for running text. */
export function Tex({ children, inline = false }: { children: string; inline?: boolean }) {
  const html = katex.renderToString(children, { displayMode: !inline, throwOnError: false, output: "html" });
  const Tag = inline ? "span" : "div";
  // "tex" scopes the typeface override in index.css.
  return <Tag className="tex" dangerouslySetInnerHTML={{ __html: html }} />;
}
