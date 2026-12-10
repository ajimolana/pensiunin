<p align="center">
  <img src="public/logo.png" width="96" alt="Pensiunin icon">
</p>

<h1 align="center">Pensiunin</h1>

<p align="center">Find out if your pension will be enough, and what it takes.</p>

<p align="center">
  <a href="https://pensiunin.vercel.app"><img src="https://img.shields.io/badge/Open_web_app-0f9f9b?style=for-the-badge&logo=vercel&logoColor=white" height="36" alt="Open web app"></a>
</p>

<p align="center">
  <img src=".github/screenshot.jpg" width="100%" alt="Pensiunin result page for Budi: about Rp 13.7 million a month for life from age 58, the monthly contribution, and a check that the pension reaches 70% of his last salary">
</p>

Answer seven short questions and Pensiunin shows what your pension could look like, in plain words and in today's money. It works for a pension plan at work (a defined benefit plan paid for life) and for saving on your own.

## Features

- **Your monthly pension in today's money**: the main figure is what it buys today, with the amount you'll actually see in your retirement year next to it.
- **What it takes**: the monthly contribution into a work plan, or the monthly deposit to reach your own goal. A goal can be a monthly pension or a total at retirement.
- **Is it enough?**: a work pension is checked against 70% of your last salary, a deposit against your salary today. When it falls short, it suggests ways to close the gap, such as saving a little extra, lowering the goal or retiring a few years later, and shows what waiting five years would cost.
- **Your money over time**: one chart from today to old age. The fund builds up until you retire, then pays your pension. For a work plan, a dashed line shows the fund needed for 70% of your last salary.
- **Adjust your plan**: change the retirement age or the scenario (Careful, Middle, Optimistic) and every figure updates at once. You can also set the investment return, salary growth and accrual rate yourself.
- **Calculation details**: each step worked out with your own numbers, a year-by-year table, and for work plans the actuarial detail: the EAN, AAN and PUC funding methods, their formulas and the commutation table.
- **Built for lay readers**: amounts typed in a field are also shown in words ("8.5 million"), so a missing zero stands out, and no screen uses jargon.
- **Indonesian and English**, light and dark mode, and a layout that works from phones to wide screens.
- **Private**: no account and no server. Your answers are saved in your own browser only.

## How it's calculated

Pensiunin is the successor of [danapensiun](https://github.com/ajimolana/danapensiun), rebuilt as a React web app for lay users.

- **Work pension plans** use a defined benefit valuation for one member: the pension is a percentage × years of service × last salary, paid monthly for life. Survival chances come from the Indonesian Mortality Table (TMI 2023). The figures on the result page use the Entry Age Normal (EAN) method; the Attained Age Normal (AAN) and Projected Unit Credit (PUC) methods are shown alongside for comparison.
- **Saving on your own** has no pool to pay for a long life, so the money is planned to last until age 95. Deposits rise each year with your salary, and savings you already have grow alongside them.

The actuarial engine in `src/engine` is tested against the output of the danapensiun engine, which was validated for a thesis.

This is a simulation for a general picture, not financial advice.

## Local development

Requires Node.js 20.19+ (Vite 8).

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm test         # unit tests (Vitest)
npm run lint     # oxlint
npm run build    # production build in dist/
```

To regenerate the engine's test fixtures from danapensiun:

```bash
python -I scripts/gen_fixtures.py ../danapensiun/main.py src/engine/__fixtures__/danapensiun.json
```

## Built with

React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, Recharts and KaTeX.

## License

The code is under the [MIT License](LICENSE). The Pensiunin name, logo and turtle mascot (`public/logo.png`, `public/favicon.png` and `public/mascot/`) are not covered by it: all rights reserved.
