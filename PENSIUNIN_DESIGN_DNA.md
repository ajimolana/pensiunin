# PENSIUNIN_DESIGN_DNA.md
### Pensiunin — Design & Engineering DNA

> **Note to AI / coding assistants:**
> This is the source of truth for how Pensiunin looks, reads and is built. Read it before changing any screen, copy or calculation. Don't deviate from it unless the owner asks. When a decision here changes, update this file in the same change. Pensiunin inherits its color system and surface craft from Maulworks (`../maulworks/MAULWORKS_DESIGN_DNA.md`); where the two differ, this file wins for Pensiunin.

---

## 0. The Core Philosophy

Pensiunin answers one question for someone who knows nothing about pensions: **"Will my pension be enough, and what does it take?"** Everything serves that person. The math is the real actuarial math pension funds use, but the visitor never has to know a method name to get their answer.

Three words: **Calm. Honest. Guided.**

- **Ask before showing.** No number appears until the visitor has given their own answers. A dashboard of sample figures on first load was tried and rejected: it confused laypeople ("why am I seeing numbers before I typed anything?").
- **Answer first, depth on request.** The result is told as a short story. Detail is one tap away, never in the way.
- **Real math, plain words.** The engine is the validated actuarial one (EAN/AAN/PUC, TMI 2023). The words on screen are everyday Indonesian or English.

---

## 1. 🎨 Visual DNA (The Look)

### Color System — Maulworks Palette, Cyan Accent
- **Dark mode is the Maulworks palette:** page `#101010`, surfaces `#141414`, popovers `#161616`, muted fills `#1c1c1c`, text `#fafafa`, secondary text `#a1a1aa`. Never pure black, and never tinted. A green-tinted near-black (`oklch(0.165 0.012 170)`) and a lifted slate-teal were both tried and rejected.
- **Accent is cyan `#57e5e1`** (one of the Maulworks accents), with `#101010` text on it. Emerald green and teal were tried first; the owner preferred the Maulworks accent. In light mode the accent deepens to `oklch(0.55 0.095 195)` so white text on it and the accent text on white stay readable.
- **Light mode is neutral zinc:** page `#fafafa`, cards `#ffffff`, borders `#e4e4e7`, secondary text `#71717a`.
- **One accent per screen.** Everything else is neutral. Status colors (`--good`, `--warn`, `--bad`) are reserved for the "Is it enough?" verdict and always come with the mascot's face, a word (the verdict) and the gauge position, never color alone.
- **All colors are CSS variables in `src/index.css`.** Components never hardcode a hex value. The illustration palette has its own `--il-*` tokens.

### Atmosphere — Light Instead of Photos
Maulworks gets its richness from photos and a WebGL aurora. Pensiunin has no photos, so every bit of depth comes from light, color and SVG. Flat cards on a flat page were tried and rejected as lifeless; the result hero, the first card with a gradient glow, set the standard the rest now follows.
- **Page backdrop (`.app-backdrop`):** a fixed layer behind everything with three soft lights from the edges (accent top-left, the Maulworks aurora teal `#101e21` top-right, a faint gold from below), a 22px dot grid that fades out below the header, and a fine SVG grain (6% in dark, 3.5% in light) so the dark never looks like flat plastic. Tokens: `--bd-1..3`, `--bd-dot`, `--bd-noise`.
- **Every card is lit from one corner (`.surface-glow`),** set per card with `glow(color, at)` from `src/lib/glow.ts`. The color carries meaning: `accent` for every card (hero, levers, chart, tips, edit answers), and `good` / `warn` / `bad` for "Is it enough?", which follows the verdict. A `gold` glow on the tips was rejected: one card in its own color looked out of place. A plain "Is it enough?" (no glow, on the idea that its meter and verdict box already bring color) was tried and the owner asked for the glow back.
- **Top highlight line (`.top-line`):** the Maulworks hairline of light along every card's top edge, always on.
- **The one figure that matters** (the monthly pension) uses `.figure-gradient`: text color into the accent. Nothing else gets gradient text.
- **SVG decorations, accent-colored and fading:** horizon rings behind the welcome card. They fade out at their edges and never carry meaning.
- No black drop shadows anywhere. The primary CTA glows on hover (`hover:shadow-[0_0_24px_-4px_var(--primary)]`) and presses with `active:scale-95`; nothing lifts on hover. The glow must be the only edge: the CTA keeps its full fill on hover and paints under its transparent border (`bg-clip-border`), otherwise a dimmed fill and a 1px gap read as a colored outline.
- Decorations may reach past the content box, never the screen: the app root is `overflow-x-clip`, so the page never scrolls sideways.

### Shape Language — Soft and Round
| Element | Radius |
|---|---|
| Section cards, hero | `rounded-3xl` |
| Choice cards, inner panels, notes | `rounded-2xl` |
| Inputs, steppers | `rounded-lg` |
| Buttons, pills, badges, progress bar | `rounded-full` |

Section titles are **plain text** (`font-semibold`), with no icon: a tinted badge was dropped first as clutter, then the plain icons too, since they stacked on the first item below them (the tips' number 1, the verdict's check) and only some sections had one. Small icons stay where they label something inside a card ("What it takes" in the hero). Number badges (steps, tips) keep their circle, since a bare number needs one.

### Typography — Plus Jakarta Sans
- **Font:** Plus Jakarta Sans (variable, via `@fontsource-variable/plus-jakarta-sans`). It was designed in Indonesia and is common in local apps, so it feels familiar to the audience. (Maulworks uses Poppins; Pensiunin keeps its own voice here on purpose.)
- Question titles: `text-2xl sm:text-3xl font-bold tracking-tight`.
- The big pension figure: `text-4xl sm:text-5xl font-extrabold tabular-nums`.
- Every number uses `tabular-nums`.

### Logo
- The mascot is a baby turtle (slow and steady, and you get there). The logo is the waving side view, `mascot/poses/hello.png`, made with an image model.
- `public/logo.png` (README) and `public/favicon.png` (tab and header) are that turtle on a transparent background: no tile, border or white box (the owner rejected it).
- Rejected: flat glyphs on a solid accent tile, gradient marks on dark tiles, a 3D coin with a rising sun, and the front-view turtle on a white tile.
- The "no emoji, own SVG pictograms" rule below still covers in-app illustrations; the turtle is the one raster artwork.

### Mascot Style Guide
Read this before drawing, generating or restyling the turtle.
- **The reference is `mascot/poses/hello.png`** (the logo). Attach it to the image model; words alone drift. `mascot/reference/` has older front, side, back and top pictures as extra help.
- **All new mascot art comes from an AI image generator:** poses, other angles and new references. Write the prompt, the owner generates, the cut-out goes in `mascot/poses/`.
- **Blender is not used any more** (owner, 2026-12-10). `scripts/mascot.py`, `mascot/turtle.blend`, `mascot/layers/`, `mascot/preview.png` and the other pictures in `mascot/poses/` are leftovers of that attempt, kept on this computer only and out of the repo: don't use them as references or put them in the app.
- **Always the same:** a baby turtle lying low; a big round head in front of a dome shell much wider than the head; two stubby front feet; no neck, teeth or eyebrows. Closed happy eyes in the logo (open eyes are fine in poses).
- **Shell:** large rounded plates with soft seams, a darker rim, and a thick lip around the head opening, as in the logo.
- **Colors:** shell `#4DF2F4` to `#0298AE`, rim `#0C969B` to `#046C72`, skin `#D2FCEA` to `#7FD6B2`, eyes and mouth `#1C2030`, blush `#FF9F86`.
- **Default finish:** soft matte 3D, like a vinyl toy, soft light from the upper left, soft contact shadow, no text or props.
- **A new style** (flat, outline, sticker and so on) changes only the finish. Keep the shape, shell pattern and colors unless the owner asks otherwise.

### Illustrations — Our Own SVGs, Never Emoji
- Pictograms come from `src/components/illustration.tsx`: flat, rounded, two-tone, on a 48×48 grid, colored only through the `--il-*` tokens so they follow the theme.
- **No emoji anywhere**, in JSX or in i18n strings. System emoji ("cheap") and the bundled Microsoft Fluent 3D set ("still very bad") were both tried and rejected.
- A new pictogram is drawn in the same style in that file.

### Numbers on Screen
- Lay screens show estimates rounded to four significant digits (`formatRupiahApprox`: Rp 22.610.000), because exact rupiah amounts pretend to a precision an estimate doesn't have.
- The "How it's worked out" steps show exact rupiah so the visitor can check the multiplication.
- Future rupiah are always paired with a hint of today's value (3% inflation), because "Rp 22 juta" in 24 years reads bigger than it is.

---

## 2. 🧭 Flow DNA (The Journey)

### Three Stages: Welcome → Questions → Result
1. **Welcome:** one headline question ("Retirement later: will it be enough?"), what you'll learn, two trust lines (TMI 2023, not advice; "stays on this device" was removed by the owner: the app collects nothing, so the promise only raised the question), one primary CTA. "See my last result" appears only when a finished answer set is saved.
2. **Questions, one per screen,** with a progress bar and Back/Next. Personal answers start **empty**; only technical defaults (benefit rate 2.5%, the "Middle" scenario) are pre-set.
3. **A short "Working out your pension…" pause** (about 2 s, 150 ms per step under reduced motion), naming what is being calculated. The math is instant; a result that appears with no visible work reads as a guess.

### Question Craft (Psychology)
- **Optional name first,** then used to greet ("Hi, Rina!"). It makes the rest feel personal.
- **Retirement age is open:** any age from next year up to 99 (45 to 70 was rejected as too tight).
- **Choices beat typing:** situation, sex, retirement age (55/56/58/60 chips), lifestyle (Simple / Comfortable / Same as now). Typing only for age and salary.
- **"I don't know" is a valid answer** (benefit formula → the common 2.5%). Never force a visitor to know plan jargon.
- **No privacy promise in the copy.** The "stays on this device" line and an earlier repeat under the salary field were both removed.
- **Why sex is asked** is a "?" icon right after its label, opening the explanation without a title. A permanent line under the question title and a worded "Why do we ask?" link were both rejected.
- **Join time is not asked:** the work plan is counted from today, since that is how visitors think of it. Someone already in it opens "Already in the plan for some years?" on the pension formula step. A separate question (by age, then by years) was rejected as tiring and confusing.
- **No middle dots (·) as separators** in visible copy; use a comma, colon or parentheses.
- **Same order on both paths:** savings is question 6 either way; only question 7 differs (the goal for savers, the plan's formula for employees). Both are labelled "Goal / Target" in the answers list; for employees the value is what the formula pays ("75% of last salary"), not the rate, and the question asks "How much will your work plan pay?". A question that changes position between paths reads as inconsistent.
- **The welcome screen has no "Free, no sign-up" badge** (removed by the owner, like the "stays on this device" line): the title leads.
- **The mascot** (`public/logo.png`, the turtle) sits faded (15%) in the top-right corner of the result hero, where a sunrise icon used to be, at every width: it was first hidden on the wide (two-half) hero for fear it would sit behind "What it takes", but there the hero is as tall as the plan card and its content is centred, so the corner is empty, and the owner wanted it back. Poses in `public/mascot/` (relaxed, calculating, enough, cheering) are cut from `mascot/preview.png` with the grey background keyed out (low chroma and light = transparent), not rendered from Blender. The calculating screen has no mascot (tried, then dropped by the owner): it keeps a spinner, a gradient arc with a glowing head on a soft track (`.spinner-arc`), and a curve drawing itself was tried in its place and not kept. Only enough and cheering ship in `public/mascot/`. The verdict heading shows "enough" when it's enough and "cheering" otherwise, in place of the status icon, so a shortfall reads as encouragement. The mascot stays out of the questions, charts and calculation details, where people are reading numbers.
- **Money fields show the amount in words** inside the field, at the right ("8,5 juta", "125 juta", "1,25 miliar"; "8.5 million" in English), truncated to two decimals so it never reads higher than typed. A missing or extra zero in a long rupiah figure is the costliest typo, and the words make it visible at once.
- **The first choice is where the pension comes from** ("A pension plan at work" / "My own retirement savings"), not a yes/no about being in a plan. "ASN or not" and "employee or self-employed" were considered and not chosen.
- **Optional questions say so and can be skipped:** The questions never ask about the scenario: everyone starts on "Middle" and can switch in "Adjust your plan". A scenario step (Careful / Middle / Optimistic) read like the lifestyle choices and was removed. Both paths ask "Do you have savings for retirement already?" as two choice cards first, like the pension formula question ("Not yet" / "Yes, I have"; "I'll enter it" was rejected as wordy). "Not yet" moves on by itself; "Yes" reveals the amount field. A bare money field with "Skip" was rejected: lay users read it as something they must fill in now. Both paths have 7 questions. An employee's savings grow at the investment return, are drawn to age 95, and count in "Is it enough?" (its own row, the share, the shortfall and the retire-later option); the hero, chart and actuarial views stay the work plan only.
- **A saver's goal is monthly or a total** (on the goal step, two radio options under "Choose one way"; a tab-like switch read as two forms that both had to be filled). A third "My deposit" tab (type a deposit, get the pension) was removed: it is not a goal, and it confused the step. The three lifestyle choices are small tiles in one row, not tall illustrated cards. The monthly goal is in today's money (the lifestyle choices are shares of today's salary); the total is what the account should show at retirement, with a note on what it buys per month in today's money.
- **Live feedback under answers:** "You've been in for 7 years" or "You'd join in 5 years" on the join step (asked right after current age, before retirement), then "That's 24 years from now. By then you'll have 31 years of service."
- **Errors show only after a Next press,** never while someone types their first answer.
- Picking the situation advances by itself (one tap is the whole answer). Other steps wait for Next.

### The Result Story (in this order)
1. Greeting (no subtitle: "the main figures are in today's money" repeated the hero's own line, and cost a phone 40px), then the hero: the monthly pension **in today's money** as the big number (a future-rupiah figure from 2051 means little to a layperson), "every month, for life" (employee) or "every month, until age 95" (saver), a line on how long that is against the average lifetime (TMI 2023). Under the big figure, "Today Rp X → In 2058 Rp Y" shows the same money in both years' rupiah (it replaced the "Amount in 2058" key figure, which lay readers didn't connect to "today's money"). The hero carries no total figures: the lump sum, fund so far, deposits and returns were removed because visitors only want to know what they'll get each month; the totals stay in the chart and the calculation details. The two explanations (prices rise, so today's and the later amount buy the same; how long the money lasts against the average lifetime) sit behind one "?" at the end of the "until age 95, in today's money" line, and only print at the card's foot: as two paragraphs there they made the hero 700px tall on a phone. Small bordered side boxes were tried and read as clutter; a saver's own savings today are not repeated there. "Need vs have" uses today's money too; the lump sum and the lifetime chart stay in future rupiah and say so.
2. **What it takes:** monthly contribution (employee) or deposit (saver). A saver's line doesn't repeat the deposit's share of salary (the verdict opens with it); an employee's keeps it, since their verdict shows a different share (the replacement ratio). Employees see it titled "Monthly contribution" / "Iuran ke dana pensiun", saying the employer pays it (sometimes partly from salary): "What it takes" made them think they had to set it aside themselves. It is the hero's second half, under the pension and a dividing line, at every width (owner, 2026-12-22). From 2026-12-10 it sat beside the pension in equal halves whenever the hero was at least 42rem wide (a container query), but the hero is as tall as the plan card beside it, so the side-by-side content left wide empty bands above and below; stacked, the content fills that height. Still rejected: a 3:2 split (a wide blank on the left), a screen breakpoint (`md`, which squeezed the half into a sliver), and a separate card (a hollow box on desktop). A planned later join says "Starts at age N". The hero content is centred vertically, since the plan card beside it sets the row height.
3. **Is it enough?:** what you need in rupiah per month (employees: 70% of the last salary) and the shortfall or surplus ("Right on target" when it rounds to zero), listed plainly with divider lines (the tinted box around them was removed); the pension itself is not repeated, the hero and the share sentence already give it, a gauge in three named bands with the current band in bold, and a verdict. The section has no visible "Is it enough?" title (it is the section's `aria-label`): the verdict is the heading, worded as the answer ("Your pension is enough" / "Pensiunmu sudah cukup", "…almost enough", "…isn't enough yet"; savers "Your deposit is light / takes commitment / is heavy") with its status icon. The verdict's second sentence never repeats the ways listed under it ("some extra savings can close the gap", "retiring a little later makes it smaller" were cut); a heavy saver's keeps "start with what you can afford and raise it slowly", which the list doesn't offer. A title icon stacked above the verdict icon looked cluttered, and a verdict without its check mark lost its warmth. One shape for every verdict: the verdict heading and the share sentence with the amounts beside them (employees), the gauge across the whole card, then the ways as a list under it. Two tall halves were rejected: one was always mostly blank, and which one changed with the verdict. A saver with a goal also gets "Lower the goal to …" (a fifth lower, rounded), since retiring later was their only way. No way is boxed: each is a title and one line, and only the ways that change the plan (retire later, lower the goal) have a "Try" link. Two matching boxes with only one clickable were rejected. A separate verdict box was tried and dropped: it repeated the gauge's band label and the 70% beside it. A saver on a light deposit has no right half, and the section narrows to one column. Employees are measured against the 70% replacement ratio (bands <40%, <70%, ≥70%); savers on deposit burden (≤15% light, ≤30% medium, else heavy). When not in the best band, "Ways to close the gap" lists the extra saving (employees) and a one-tap "Retire 3 years later, at N" (never past 65). Jumping to whatever age reaches the goal (often 70) was tried and rejected by the owner: a far-off age is advice nobody takes.
 Under the verdict sentence, one plain line (an hourglass icon was tried and read as a stray logo) shows the cost of waiting 5 years (fewer when retirement is closer): savers see their deposit as a share of the salary then against today's share, employees with a shortfall see the extra saving in rupiah, both amounts named. People weigh a loss more than a gain, so this is the nudge to start now. Employees with no shortfall see nothing: their pension comes from the plan. The ways are a plain list, one row per way between divider lines, at every width: a title and one line of what it changes on the left, and, where it can be tried here, a quiet accent text link at the right of the row ("Try age 58 →"; just "Try →" on phones, the full label as its accessible name). Rejected: the ways side by side in columns (the buttons landed in different places, one beside its text and one under it), outlined buttons (they read as something the visitor was forced to do), buttons under the text (half of each column empty) and a round arrow-only button on phones.
4. **Your money over time** ("Perkembangan danamu"; "over a lifetime" was too long for a section name): one area series from the first year of saving to age 100. It climbs to the lump sum at retirement (labelled), then falls; the retirement years are shaded, and "Now" and the average lifetime are dashed lines. Employees also get a dashed "Needed for 70% of last salary" line (the plan's curve scaled to the 70% goal, less what own savings pay, so the gap between the lines is the verdict's shortfall), with a two-item legend above, as PensionBee and Wealthsimple draw "need" against "have". Savers get no need line: their fund is sized to their own goal, so it would sit exactly on the area. Employees: the reserve per surviving pensioner, which never reaches zero because the pool pays the long-lived. Savers: drawn down by hand at the same rate, with a red dot where it runs out. Lifetime came out of the competitor review (Wealthsimple, PensionBee, T. Rowe Price) as the clearest single visual. Its caption is one sentence plus "The chart shows future rupiah" (the longer-than-average point is the chart's own "Average" line and the hero's "?"; five lines on a phone were too many). On phones (below `sm`) the peak amount is short ("Rp 2.4B"; the full amount ran into the "Average" label), the age ticks are at least 10 years apart (7 elsewhere; 23 and 30 touched) the money axis is 68px wide, and the chart is 208px tall (256px made it the tallest block on the phone page; the one curve reads fine shorter).
5. **Tips** (both languages; "What you can do" was a sentence, not a section name): concrete tips, at the end of the page, as "what to do next": a compact numbered list (small number badge, then the text), one row each on phones and three columns from `sm`, in the left column on desktop. Bordered tiles were tried and took far too much room, on phones especially. Between the levers and the detail they broke the flow on a phone, and under the pinned levers on desktop they made the column taller than a laptop screen.
6. **Adjust your plan** ("Sesuaikan rencana"): On phones the scenario note under the switch is one line (the rates); the blurb ("Balanced, fits most people") shows from `sm`, since the switch already names the scenario. on phones and tablets it shows the pension (today's money) and the monthly contribution live at the top of the card (two one-line rows, the result before the controls), because there the answer is scrolled out of view and a lever with no visible effect feels broken. From `lg` the card sits beside the hero, which already updates live, so the rows are hidden: the owner flagged the pension figure appearing three times. Only retirement age and the scenario (a three-way switch; only from `lg` up to `2xl` it becomes three stacked rows with their rates, so the card can be narrow (the hero no longer splits, but an 18rem card still can't fit "Optimistic" in a three-way switch). Stacking at every width was rejected), plus a "Set my own numbers" link that opens the Assumptions tab below. Everything recalculates live.
7. **Calculation details** ("Rincian perhitungan") tabs: How it's worked out (steps with the visitor's own numbers), Year by year (chart and table), Assumptions (investment return, salary growth, accrual % as sliders), Actuarial detail (employees only), Questions. **Actuarial detail** is an accordion of four sections, all closed at first and one open at a time, each a title and a one-line summary: Method comparison, Formulas, Commutation table, Methodology. A second row of sub-tabs was rejected: on a phone it ran off the screen, and each sub-tab opened straight into a wall of content (Method comparison is about 3,800px tall on a phone). **Method comparison** is kept short for phones (it was about 3,800px, now about 2,400): the three base values (Bᵣ, lump sum, PVFB) share one bordered panel instead of three cards; each method is a compact card with its color bar, the yearly cost (NC) and liability (AL) side by side and the total to retirement under them, with no description (that lives in Methodology) and whole rupiah (cents stay in Formulas and the year table); one chart with a "Contribution / Liability" switch replaces two stacked charts; under it, only two lines (the contribution pattern, and that every method reaches the same fund); the separate "What this shows" card with its rankings, which repeated the cards' numbers, was dropped. The accordion content is `h-auto`, since the lazy views arrive after Radix measures the height and were clipped. **Methodology** ("Metodologi") is for readers with an actuarial or math background, and words only (the formulas are in Formulas; repeating them made it 2,000px tall on a phone): three short groups (basis, funding methods, limits; three columns from `@3xl`), stating the choices an actuary would ask about: one rate before and after retirement, Woolhouse for ä⁽¹²⁾, level-dollar EAN (not level percent of salary), AAN starting from the PUC liability, the page's contribution as EAN NC / 12, the 3% inflation and 70% goal, what isn't modelled (withdrawal, disability, death benefit, indexation, fees, tax), and what the tests check against danapensiun. Keep it in step with the engine.
8. **Save as PDF** (parked 2026-12-10: the owner judged it not ready, so the button is removed; the print layout below stays and is what Ctrl+P gives): the browser's own print, no library. On paper the page is always light (the dark class is lifted for the print and put back after), the file is named "Ringkasan pensiun <name>", and the header, "Adjust your plan", the detail tabs, tips, the answers card and every button are left out. A paper-only "Answers and assumptions" block (ages, salary, savings, goal or accrual %, scenario with its rates) and a "Pensiunin, <date>" line make the PDF stand on its own, as PensionBee's summary does.
8. **Edit answers** ("Ubah jawaban"): a small card beside the tips (the plan card's column on desktop), title and buttons only, so it is no taller than the tips: "Back to the questions" ("Kembali ke pertanyaan") as the filled button, "Start over" (with a confirm) as a ghost under it. Its title is a short noun, like every section; "Not quite right?" / "Ada yang kurang pas?" was rejected as unnatural, and "Your answers" as not saying what the card is for. Then a footer line stating the actuarial basis, left-aligned and as wide as the page. A full-width tips strip with the buttons stranded below it on the left was rejected as untidy.

A story-only result was tried and rejected as too thin; the levers and the detail tabs are the answer to "I want to check it in more detail". There is no separate "advanced mode" switch: the page is layered instead (answer, simple levers, detail section), so experts scroll down and nobody has to choose a mode. Rate sliders live only in the detail section. On phones the section starts closed ("Choose a section"), since it is depth on request and "Step by step" open by default added a screen of scrolling; from `sm` "Step by step" is open. On phones the sections are a dropdown (full width, 44px tall, the current section shown), one row whatever the number of sections; from `sm` they are the tab row. Rejected on phones: a row that scrolled sideways (it hid half the tabs), a wrap that spilled outside the pill, and a two-column grid (an odd last tab, FAQ for employees, stretched across the full width; three to a row doesn't fit English on a 360px phone). On phones "Year by year" drops the salary column, wraps its headers and puts the "now"/"retire" badge under the age, so the table never scrolls sideways.

### Naming
- **Section and tab names are short nouns:** "Tips", "Calculation details", "Your money over time", "Step by step", "Year by year", "Assumptions", "Actuarial details", "Methodology", "FAQ"; in Indonesian "Rincian perhitungan", "Perkembangan danamu", "Langkah hitung", "Per tahun", "Asumsi", "Detail aktuaria", "Metodologi", "Tanya jawab".
- **Action cards and buttons are short verbs:** "Adjust your plan" / "Sesuaikan rencana", "Edit answers" / "Ubah jawaban", "Start over" / "Mulai ulang", "Set my own numbers" / "Atur angka sendiri".
- **Figure labels use plain finance terms:** "What it takes" / "Yang perlu disiapkan", "Amount in 2049" / "Nominal di tahun 2049", "Money needed at 58" / "Dana yang dibutuhkan di umur 58" (the words "lump sum" were rejected as jargon), "Target", "Shortfall" / "Kekurangan", "Surplus" / "Kelebihan".
- Rejected as sentences or stiff: "Try changing your plan", "To make that happen", "How it's worked out", "What you can do", "In 2049 rupiah", "All at once, at 58", "You need", "Short by" / "Ahead by", "Here's your pension picture".

### Indonesian Copy
Indonesian is written as a native speaker would say it, not translated from the English line by line. The owner rejected calques such as "Dalam rupiah tahun 2049", "Supaya itu terwujud", "Terasa ringan", "datang terpisah" and "Ada yang kurang pas?". Casual "kamu", short sentences, everyday words ("nominal", "tiap bulan", "panjang umur", "kekurangan"), and "Rp" bound to its number by a no-break space.

### Method Names Stay Hidden Up Front
Ordinary screens never say EAN, AAN or PUC. The visitor cares about "this is my estimate, and it uses the real formulas". Method names appear only inside the Actuarial detail tab.

### Responsive Layout — Desktop Is Not a Long Phone
One long centered column on a desktop screen was shipped once and rejected ("jelek banget"). Every screen has its own wide layout:
- **Welcome:** two columns from `lg` (headline and CTA left, what-you'll-learn card right).
- **Questions:** from `lg` a second column, "Your answers": each answered step with its value, clickable to jump back to it. Once every answer is valid it shows "Skip to my result", so changing one answer never means clicking through all eight. On phones the same shortcut is a link under the question.
- **Page width:** `max-w-6xl` (1152 px), growing to `88rem` (1408 px) from `2xl` on every screen and the header, so on a 1920 px monitor the plan card reads as a side panel instead of a third column in a narrow centred block.
- **Formulas** (actuarial tab) use KaTeX for layout but the app's typeface (Plus Jakarta Sans, override in `index.css` scoped by `.tex`); KaTeX's Computer Modern looked like a pasted document. Rupiah in whole rupiah, commutation values and factors to 4 decimals, acronyms (PVFB, NC, AL, EAN) upright with `\mathrm`.
- **Result:** from `lg` a two-column grid (`minmax(0,1fr)_18rem` up to `2xl`, `24rem` from `2xl`). Left: greeting and the hero (pension and what it takes). Right, in the hero's row only and as tall as it: "Adjust your plan" (a pinned column was tried and left an empty gap under the card). Below, full width: "Is it enough?" (two halves), the lifetime chart and the detail; then the tips (left) and the "Edit answers" card (right), and the footer line across both. "Calculation details" spans both columns below, since its tabs and tables need the width. Section names are short nouns, not sentences ("For those who want more detail" was rejected). Every card uses `p-5 sm:p-8` (24px on phones was trimmed to 20px to shorten the page; the chart and Calculation details use `p-3` plus their content's own `px-2`, so all text sits 20px in), cards are 16px apart on phones and 20px from `sm`, text inside a card uses the card's full width (no `max-w` caps on captions or steps: a cap broke lines early, leaving "a month" alone on the next line with room to spare), and the footer spans the full width.
- Phones keep the single column in reading order. The source order is the phone order; desktop placement is done with grid columns and row spans, never by rendering a section twice.
- Content width is `max-w-6xl` for header, welcome, questions and result alike.

---

## 3. 📱 Mobile-First UX

- **The screen lives in the URL** (`src/lib/route.ts`): `#/`, `#/quiz/3`, `#/result`. A refresh, a bookmark or a shared link opens the same screen; a hash, not a path, so any static host serves it. Refreshing used to drop everyone on the welcome page; that was a bug report, don't regress it.
- **Answers in progress survive a refresh:** the draft is kept in `sessionStorage` (`pensiunin:draft:v1`, per tab); finished answers go to `localStorage`. "Start over" clears both.
- **Back button steps back.** Every screen is a history entry (`go()` in `App.tsx` pushes the route); `popstate` reads the hash, not `history.state`, so hand-edited URLs work too. The calculating pause shares `#/result` and uses `replaceState`, so Back never lands on it.
- **Next sits at the thumb:** in the quiz it is fixed to the bottom on phones, inline from `sm` up.
- **Touch targets are at least 44px,** even when the visible control is smaller: the EN/ID items grow their hit area with an invisible `after:` box; the theme and exit buttons are `size-11`.
- **Focus moves to the new question.** With a mouse (`pointer: fine`) the first text input is focused; on touch the heading is, so the keyboard doesn't jump up uninvited.
- Enter moves on from anywhere in a question except a button.
- `theme-color` follows the theme (`#fafafa` / `#101010`); `viewport-fit=cover`.
- Thin scrollbars for mouse users only (`@media (pointer: fine)`).

---

## 4. 🏗️ Engineering DNA

### Stack
Vite + React 19 + TypeScript, Tailwind v4 (`@tailwindcss/vite`), shadcn/ui (radix-nova), Recharts, KaTeX (actuarial tab only), oxlint, vitest.

### The Engine Is Sacred
- `src/engine/` is the actuarial core ported from the thesis app danapensiun and validated against its output (`scripts/gen_fixtures.py`, `valuation.test.ts`). Don't change a formula without a test that proves it.
- Self-savers use `savings.ts` (interest only, no survivorship: the balance goes to heirs), with savings already held growing alongside.
- `src/lib/plan.ts` (`computePlan`) is the one entry point for the result. Employees get the valuation unchanged. Savers have no pool to pay for a long life, so their money is sized to last to **age 95** (`PAYOUT_AGE`; ten years past retirement when someone retires after 85, an annuity certain), not the average: sized with the life annuity, drawing it down by hand ran out about 6 years before the average age while the page said "for life". A monthly goal is grown with 3% inflation to retirement. A saver's deposit **rises each year with the salary** (the salary-increase assumption, which savers now also see and can set): it starts lower and stays the same share of pay, instead of a flat rupiah amount that weighs most in the first years. The hero says "this year … raise it by 5% each year", and "Year by year" lists the salary and the deposit for every year. Savings already held grow at the investment return and cut the deposit.
- The lump sum is `Bᵣ · äᵣ⁽¹²⁾` (Woolhouse) and drives every present value.

### State and Storage
- `Draft` (nullable answers) during the questionnaire; `Params` once finished. Only finished answers are saved (`pensiunin:params:v1`). "Start over" removes them.
- Language: `pensiunin:lang` (English default). Theme: `theme`.

### Copy Lives in i18n
- Every visible string is in `src/i18n/id.tsx` and `en.tsx`. `en` is typed as `Dict = typeof id`, so a missing key fails the build.
- **Copy reads like a person:** short, warm, second person ("kamu" / "you"). No em dashes (`—`) in visible copy; en dashes only in ranges. No brochure words ("innovative", "seamless").

### Lazy by Default
The actuarial views (method comparison, formulas with KaTeX, commutation table, methodology) load only when their accordion section opens. Recharts sits in its own `charts` chunk.

### Container Queries for Reused Views
The actuarial components were laid out for a full-width page; inside the result they size to their box with `@container` and `@3xl:`/`@5xl:` variants instead of viewport breakpoints.

### Search and Sharing
- The app is one client-rendered page, so everything search engines and link previews need is static in `index.html`: title, description, canonical, Open Graph, `WebApplication` JSON-LD and a `<noscript>` summary. `public/robots.txt` and `public/sitemap.xml` list the one URL (hash routes are not separate pages).
- `public/og-image.jpg` (1200×630) is the top of `.github/screenshot.jpg`. Remake it when that screenshot changes.
- **Credit:** the owner wants every project found by searching their full name. A quiet footer, "Made by" / "Dibuat oleh" Maulana Raji Shofil Fuadi, links to the portfolio (maulworks.vercel.app) on every screen except print. The page is a flex column, so on short screens the footer sits at the bottom of the viewport, not mid-page. The same name is the `author` meta and the JSON-LD `creator`.

---

## 5. ♿ Accessibility DNA

- Choice cards are real buttons with `role="radio"` and `aria-checked`; groups carry `role="radiogroup"` and a label.
- The progress bar is a `progressbar` with value and label.
- Errors use `role="alert"`; invalid fields set `aria-invalid`.
- Illustrations are `aria-hidden`; meaning is always in text.
- Status is never color alone (icon + label + sentence + gauge position).
- Motion respects `prefers-reduced-motion`.

---

## 6. 🧹 Maintenance Rules

- Run `npm run build`, `npm run lint` (no warnings) and `npm test` before calling anything done.
- No dead code or unused dependencies.
- No WIP commits: the project ships as one initial release when the rework is done.
- When a design decision changes, record it here, including what was tried and rejected, so it isn't tried again.

---

*Every screen should leave a layperson calmer than it found them: they know their number, they know it's real, and they know what to do next.*
