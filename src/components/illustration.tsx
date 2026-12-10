import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Pensiunin's own spot illustrations: flat, rounded, two-tone, drawn on a 48×48 grid.
 * Colors come from the --il-* tokens in index.css, so they follow the theme.
 */
export type IllustrationName =
  | "office"
  | "piggy"
  | "man"
  | "woman"
  | "question"
  | "document"
  | "sunrise";

const C = {
  main: "var(--il-main)",
  deep: "var(--il-deep)",
  soft: "var(--il-soft)",
  accent: "var(--il-accent)",
  accentDeep: "var(--il-accent-deep)",
  skin: "var(--il-skin)",
  hair: "var(--il-hair)",
  white: "var(--il-white)",
  rice: "var(--il-rice)",
};

export function Illustration({ name, className }: { name: IllustrationName; className?: string }) {
  const Draw = DRAWINGS[name];
  return (
    <svg viewBox="0 0 48 48" aria-hidden focusable="false" className={cn("size-8 shrink-0", className)}>
      <Draw />
    </svg>
  );
}

function Person({ hair }: { hair: "short" | "long" }) {
  const clip = useId();
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <circle cx="24" cy="24" r="21" />
        </clipPath>
      </defs>
      <circle cx="24" cy="24" r="21" fill={C.soft} />
      <g clipPath={`url(#${clip})`}>
        {hair === "long" && <path d="M14 20a10 10 0 0 1 20 0v13h-20Z" fill={C.hair} />}
        <path d="M8 48c0-9 7-15 16-15s16 6 16 15Z" fill={hair === "long" ? C.accent : C.main} />
        <rect x="21" y="27" width="6" height="7" rx="3" fill={C.skin} />
        <circle cx="24" cy="20" r="8" fill={C.skin} />
        {hair === "short" ? (
          <path d="M15.6 19.5a8.4 8.4 0 0 1 16.8 0c-2.2-2.6-5.4-3.6-8.6-3.6s-6 1.1-8.2 3.6Z" fill={C.hair} />
        ) : (
          <path d="M15.8 20a8.2 8.2 0 0 1 16.4 0c-3-1-6.4-2.8-8.4-5.4-1.8 2.6-4.6 4.4-8 5.4Z" fill={C.hair} />
        )}
      </g>
    </>
  );
}

const DRAWINGS: Record<IllustrationName, () => React.ReactElement> = {
  office: () => (
    <>
      <rect x="11" y="7" width="26" height="35" rx="3.5" fill={C.main} />
      {[13, 19.5, 26].map((y) =>
        [15.5, 22, 28.5].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="4" height="4" rx="1" fill={C.soft} />),
      )}
      <rect x="20" y="33" width="8" height="9" rx="1.5" fill={C.accent} />
      <rect x="6" y="40" width="36" height="3.5" rx="1.75" fill={C.deep} />
    </>
  ),
  piggy: () => (
    <>
      <circle cx="24" cy="9.5" r="5" fill={C.accent} />
      <rect x="22.6" y="7" width="2.8" height="5" rx="1.4" fill={C.accentDeep} />
      <path d="M14 20.5 12.5 14l7 3.4Z" fill={C.deep} />
      <rect x="13" y="33" width="5" height="8" rx="2" fill={C.deep} />
      <rect x="29" y="33" width="5" height="8" rx="2" fill={C.deep} />
      <ellipse cx="23" cy="27" rx="15" ry="11" fill={C.main} />
      <rect x="19" y="17.6" width="9" height="2.4" rx="1.2" fill={C.deep} />
      <ellipse cx="38.5" cy="27" rx="3.5" ry="4" fill={C.soft} />
      <circle cx="38" cy="26" r="0.9" fill={C.deep} />
      <circle cx="38" cy="28.2" r="0.9" fill={C.deep} />
      <circle cx="31" cy="23" r="1.6" fill={C.deep} />
      <path d="M8.5 26c-2.4 0-3.5-1.4-3-3" stroke={C.deep} strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  ),
  man: () => <Person hair="short" />,
  woman: () => <Person hair="long" />,
  question: () => (
    <>
      <path d="M8 9h32a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H22l-9 7v-7H8a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4Z" fill={C.soft} />
      <path d="M19.5 18.5a4.5 4.5 0 1 1 6.8 3.9c-1.4.8-2.3 1.8-2.3 3.4v.4" stroke={C.main} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <circle cx="24" cy="30.5" r="2.1" fill={C.main} />
    </>
  ),
  document: () => (
    <>
      <path d="M10 8a3 3 0 0 1 3-3h15l9 9v26a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3Z" fill={C.soft} />
      <path d="M28 5v6a3 3 0 0 0 3 3h6Z" fill={C.main} opacity="0.6" />
      <rect x="15" y="17" width="12" height="2.5" rx="1.25" fill={C.main} />
      <rect x="15" y="23" width="16" height="2.5" rx="1.25" fill={C.main} opacity="0.5" />
      <rect x="15" y="29" width="10" height="2.5" rx="1.25" fill={C.main} opacity="0.5" />
      <circle cx="35" cy="35" r="8" fill={C.main} />
      <path d="m31.5 35 2.5 2.5 4.5-5" stroke={C.white} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  sunrise: () => (
    <>
      {[-60, -30, 0, 30, 60].map((deg) => (
        <rect key={deg} x="22.75" y="4" width="2.5" height="6" rx="1.25" fill={C.accent} transform={`rotate(${deg} 24 29)`} />
      ))}
      <path d="M12 29a12 12 0 0 1 24 0Z" fill={C.accent} />
      <path d="M2 34c6-5 12-6 18-3s12 4 26-2v12a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" fill={C.main} />
      <path d="M2 38c8-3 14-2 22 0s14 2 22-1v4a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" fill={C.deep} />
    </>
  ),
};
