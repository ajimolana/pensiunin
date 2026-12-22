import type { ReactNode } from "react";
import type { Dict, TexFn } from "./id";

const strong = (children: ReactNode) => <strong className="text-foreground">{children}</strong>;

export const en: Dict = {
  app: {
    tagline: "Understand your pension",
    loading: "Loading",
    themeDark: "Dark mode",
    themeLight: "Light mode",
    language: "Language",
    home: "Back to start",
    madeBy: "Made by",
  },
  errors: {
    valuationNotBeforeRetirement: "Your current age must be below your retirement age.",
    retirementNotAfterEntry: "Your retirement age must be above the age you joined the plan.",
  },
  units: {
    perMonth: "/ month",
    lumpSum: "in total",
    or: "or",
    age: (n: number | string) => `Age ${n}`,
    ageTick: (n: number) => `${n}`,
    now: "Now",
    fund: "Fund",
    legend: "Legend",
  },
  sex: { L: "Man", P: "Woman" },
  presets: {
    careful: { label: "Careful", blurb: "Safer, assumes low returns." },
    moderate: { label: "Middle", blurb: "Balanced, fits most people." },
    optimistic: { label: "Optimistic", blurb: "Riskier, assumes high returns." },
  },
  welcome: {
    title: "Retirement later: will it be enough?",
    text: "See what your pension could look like in about 2 minutes. Just answer a few easy questions.",
    start: "Let's start",
    resume: "See my last result",
    points: [
      { title: "Your monthly pension", text: "Roughly how much you could receive every month after you stop working." },
      { title: "What it takes", text: "How much needs to be set aside each month to get there." },
      { title: "Is it enough?", text: "A simple check against your income today, with tips you can act on." },
    ],
    trust: [
      "Uses Indonesian life expectancy data (TMI 2023)",
      "Not financial advice, just a clear picture",
    ],
  },
  quiz: {
    explain: "Explanation",
    back: "Back",
    next: "Next",
    skip: "Skip",
    finish: "Show my result",
    jumpToResult: "Skip to my result",
    progress: (n: number, total: number) => `${n} of ${total}`,
    exit: "Exit to start page",
    moneyPlaceholder: "0",
    decrease: (label: string) => `Decrease ${label.toLowerCase()}`,
    increase: (label: string) => `Increase ${label.toLowerCase()}`,
    errors: {
      required: "Please answer this first.",
      age: (min: number, max: number) => `Enter an age between ${min} and ${max}.`,
      joinedYears: (max: number) => `Enter between 0 and ${max} years.`,
      money: (min: string) => `Enter at least Rp ${min}.`,
    },
    name: {
      title: "First, what should we call you?",
      help: "Optional. It just makes this feel a bit more personal.",
      label: "First name",
      placeholder: "e.g. Budi",
    },
    situation: {
      title: (name: string) => (name ? `Hi, ${name}! Where will your pension come from?` : "Where will your pension come from?"),
      help: "This decides how we do the math.",
      employee: {
        title: "A pension plan at work",
        text: "My employer will pay me a pension based on my salary and years of service.",
      },
      saver: { title: "My own retirement savings", text: "I want to know how much to set aside myself." },
      unsure: "Not sure? Pick “my own retirement savings”. You can change it any time.",
    },
    about: {
      title: "A little about you",
      sex: "Gender",
      sexWhyText:
        "On average women live longer than men, according to the Indonesian Mortality Table (TMI) 2023. The longer you live after retiring, the longer the money has to last, so the calculation differs.",
      age: "Age",
    },
    retire: {
      title: "At what age would you like to retire?",
      help: "In Indonesia most employers set retirement at 55 to 58. Pick one or set your own.",
      label: "Retirement age",
      yearsLeft: (n: number) => `That's ${n} years from now.`,
      service: (n: number) => `By then you'll have ${n} years of service.`,
    },
    join: {
      link: "Already in the plan for some years?",
      label: "Years already in the plan",
    },
    salary: {
      title: "What is your monthly salary now?",
      helpEmployee: "Use your base salary, without allowances.",
      helpSaver: "Your take-home pay is fine.",
      label: "Monthly salary",
    },
    benefit: {
      title: "How much will your work plan pay?",
      help: "Most work plans pay: a percentage × years of service × your last salary. It's in your plan's rules.",
      unknown: { title: "I don't know", text: "Use the common rate of 2.5% per year of service." },
      known: { title: "Yes, I know", text: "Use the rate in my plan's rules." },
      label: "Percentage per year of service",
      example: (p: { rate: string; years: number; share: string }) =>
        `With ${p.rate} × ${p.years} years of service, your pension is about ${p.share} of your last salary.`,
    },
    savings: {
      title: "Do you have savings for retirement already?",
      helpSaver: "For example savings, deposits, mutual funds or a DPLK you've set aside for retirement.",
      helpEmployee: "Outside your work pension: savings, deposits, mutual funds or your own DPLK set aside for retirement.",
      label: "Retirement savings",
      no: { title: "Not yet", text: "Continue without savings." },
      yes: { title: "Yes, I have", text: "Savings set aside for retirement." },
      none: "None yet",
    },
    target: {
      title: "After retiring, what kind of life do you want?",
      help: "Pick the closest one. You can also type an amount yourself.",
      modeLabel: "Choose one way",
      modes: { monthly: "Monthly pension", total: "Total at retirement" },
      todayNote: "In today's money. We account for prices rising until you retire.",
      totalLabel: "Total at retirement",
      totalNote: (p: { monthly: string; age: number }) =>
        `Enough to draw about ${p.monthly} a month (in today's money) until age ${p.age}.`,
      options: {
        simple: "Simple",
        comfortable: "Comfortable",
        same: "Same as now",
      },
      share: (share: number) => `${share}% of salary now`,
      custom: "Or type an amount per month",
      label: "Monthly pension goal",
    },
    /** Labels of the rates set by hand on the result page; the questions no longer ask them. */
    assumptions: {
      interest: "Investment return per year",
      interestTip:
        "How much the fund grows each year from investments. The higher it is, the smaller the deposits needed, but the bigger the risk of missing it.",
      salaryIncrease: "Salary increase per year",
      salaryIncreaseTip:
        "Your expected average pay rise each year until retirement. The pension is based on your last salary, so pay rises increase it too.",
      salaryIncreaseTipSaver:
        "Your expected average pay rise each year. Your deposit rises by the same rate, so it stays the same share of your salary.",
    },
    summary: {
      title: "Your answers",
      text: "Click one to change it.",
      empty: "Not answered yet",
      skipped: "Skipped",
      labels: {
        name: "Name",
        situation: "Pension source",
        about: "About you",
        retire: "Retirement age",
        salary: "Monthly salary",
        savings: "Savings",
        benefit: "Goal",
        target: "Goal",
      },
      employee: "Work pension plan",
      saver: "Saving on my own",
      ageValue: (n: number) => `age ${n}`,
      ofLastSalary: (share: string) => `${share} of last salary`,
      perMonth: (v: string) => `${v} / month`,
      total: (v: string) => `${v} total`,
    },
    loading: {
      title: "Working out your pension…",
      steps: ["Checking life expectancy", "Projecting your salary", "Working out the contributions"],
    },
  },
  story: {
    hello: (name: string) => (name ? `Your pension outlook, ${name}` : "Your pension outlook"),
    intro: "Based on your answers. The main figures are in today's money, so they're easy to picture.",
    receive: (r: number) => `From age ${r}, you'll receive about`,
    forLife: "every month, for life",
    untilAge: (age: number) => `every month, until age ${age}`,
    todayNote: "in today's money",
    same: {
      now: "Today",
      later: (year: number) => `In ${year}`,
      equals: "is worth the same as",
      text: "The amount today and the later one buy the same things. Prices rise about 3% a year, so the amount you receive then is a bigger number.",
    },
    howLong: (p: { age: number; years: number }) =>
      `Paid for as long as you live, however long that is. On average, people your age live to about ${p.age}, so that is roughly ${p.years} years of payments.`,
    howLongSaver: (p: { payout: number; age: number }) =>
      `The money is planned to last until age ${p.payout}, longer than the average for people your age (about ${p.age}). So you're covered if you live a long life.`,
    takesTitle: "What it takes",
    takesTitleEmployee: "Monthly contribution",
    employeeTakes: (share: string) =>
      `The money paid into your work pension fund each month (about ${share} of your salary). Your employer pays it, sometimes with part taken from your salary.`,
    saverTakes: (p: { share: string; years: number }) =>
      `Set aside this much every month (≈${p.share} of your salary) for the next ${p.years} years.`,
    saverTakesRising: (p: { share: string; growth: string; years: number }) =>
      `Set aside this much a month this year (≈${p.share} of your salary). Raise it by ${p.growth} each year along with your salary, for the next ${p.years} years.`,
    joinLater: (p: { age: number; years: number }) => `Starts at age ${p.age}, when you join in ${p.years} years.`,
    alreadyEnough: "What you've saved already covers this goal, as long as you leave it to grow until you retire. Anything extra is a cushion.",
    checkTitle: "Is it enough?",
    replacement: (share: string) => <>Your pension is about {strong(share)} of your last salary.</>,
    replacementWithSavings: (share: string) => <>Your pension and savings are about {strong(share)} of your last salary.</>,
    burden: (share: string) => <>The deposit is about {strong(share)} of your salary now.</>,
    need: {
      need: "Target",
      needHint: "70% of last salary",
      savings: "From your savings",
      savingsTip: (age: number) => `Your savings today, grown until you retire, then drawn every month until age ${age}.`,
      short: "Shortfall",
      over: "Surplus",
      even: "Exactly on target",
    },
    bands: { employee: ["Low", "Almost", "Enough"], saver: ["Light", "Medium", "Heavy"] },
    ways: { employee: "How to close the gap", saver: "How to lower the deposit" },
    later: (p: { years: number; age: number }) => `Retire ${p.years} ${p.years === 1 ? "year" : "years"} later, at ${p.age}`,
    laterEmployee: (share: string) => `Your pension becomes about ${share} of your last salary.`,
    laterSaver: (share: string) => `Your deposit becomes about ${share} of your salary.`,
    journey: {
      title: "Your money over time",
      employee:
        "The fund builds up until you retire, then pays your pension every month. It is pooled with other members, so your pension keeps coming even if you live longer than average.",
      saver: (p: { payout: number; avg: number }) =>
        `Your savings grow until you retire, then you draw on them every month until age ${p.payout}. That's longer than average (${p.avg}), so the money doesn't run out if you live a long life.`,
      futureNote: "The chart shows future rupiah.",
      have: "Your pension fund",
      need: "Needed for 70% of last salary",
      retired: "Retirement",
      average: (age: number) => `Average ${age}`,
      runsOut: (age: number) => `Until ${age}`,
    },
    verdict: {
      employee: {
        good: { label: "Your pension is enough", text: "Experts often suggest about 70% of your last salary to keep your lifestyle. You're there." },
        ok: { label: "Your pension is almost enough", text: "Still below the 70% that's often suggested. Some extra savings can close the gap." },
        low: { label: "Your pension isn't enough yet", text: "Well below the 70% that's often suggested. Extra savings starting now will help a lot." },
      },
      saver: {
        good: { label: "Your deposit is light", text: "Under 15% of your salary is a healthy saving habit." },
        ok: { label: "Your deposit takes commitment", text: "It's a serious amount. Starting earlier or retiring a little later makes it smaller." },
        low: { label: "Your deposit is heavy", text: "It's a big share of your salary. Try a later retirement age, a smaller goal, or start with what you can and raise it slowly." },
      },
    },
    gap: {
      title: (amount: string) => `Save an extra ${amount} / month`,
      text: "From now on, on your own, for example in a mutual fund or a DPLK.",
    },
    lower: (amount: string) => `Lower the goal to ${amount}`,
    tryTarget: "Try this goal",
    tryAge: (age: number) => `Try age ${age}`,
    print: {
      fileName: (name: string) => (name ? `Retirement summary ${name}` : "Retirement summary"),
      madeOn: (date: string) => `Pensiunin, ${date}`,
      answers: "Answers and assumptions",
    },
    delay: {
      employee: (p: { years: number; then: string; now: string }) =>
        `Start ${p.years} ${p.years === 1 ? "year" : "years"} later and the extra saving becomes ${p.then} / month, not ${p.now}.`,
      saver: (p: { years: number; then: string; now: string }) =>
        `Start ${p.years} ${p.years === 1 ? "year" : "years"} later and your deposit becomes ${p.then} of your salary, not ${p.now}.`,
    },
    tipsTitle: "Tips",
    tips: {
      employee: [
        "The numbers are more accurate when the percentage matches your plan's rules.",
        "BPJS Ketenagakerjaan (JHT and Jaminan Pensiun) comes separately, on top of this.",
      ],
      saver: [
        "Make it automatic: set up a transfer to savings or a mutual fund on payday.",
        "Starting a few years earlier makes each monthly deposit much smaller.",
        "After retiring, draw the money down slowly or buy an annuity so it pays out monthly.",
      ],
      inflation: "Prices rise every year. Review your plan once a year and raise your deposit when your salary goes up.",
    },
    assumptionsLine: (p: { rate: string; salary: string | null }) =>
      `Investment return ${p.rate}${p.salary ? `, salary rise ${p.salary}` : ""} a year.`,
    faqTitle: "Common questions",
    faq: [
      {
        q: "Why is there a monthly amount and a total amount?",
        a: "They are worth the same. The total is the money needed at retirement to pay that whole monthly pension.",
      },
      {
        q: "What does \"today's money\" mean?",
        a: "Prices rise every year, so Rp 1 million in your retirement year will buy less than it does now. We turn the main figures into today's money so you can compare them with your salary now. The total and the chart use future rupiah, the amounts that will actually be written.",
      },
      {
        q: "Why do sex and age matter?",
        a: "The calculation uses the Indonesian Mortality Table (TMI) 2023, which gives the chance of survival at each age. The longer people live on average after retiring, the bigger the fund that is needed.",
      },
      {
        q: "What is the investment return?",
        a: "What the money earns each year from investments such as deposits, bonds or shares. The higher it is, the smaller the deposits needed, but nothing is guaranteed.",
      },
      {
        q: "Where do these numbers come from?",
        a: "From the methods actuaries use to value pension funds, with TMI 2023 life expectancy data. Your actual benefit still follows your employer's plan rules.",
      },
    ],
    adjustTitle: "Edit answers",
    edit: "Back to the questions",
    restart: "Start over",
    restartConfirm: "All your answers will be removed from this device.",
    restartYes: "Yes, clear and start again",
    cancel: "Cancel",
    method: "Calculated with the actuarial methods pension funds in Indonesia actually use, with TMI 2023 life expectancy data.",
    notAdvice: "This is a simulation to give you the big picture, not financial advice.",
  },
  deep: {
    whatIfTitle: "Adjust your plan",
    retireAge: "Retirement age",
    scenario: "Scenario",
    rates: (p: { rate: string; salary: string | null }) => `Return ${p.rate}${p.salary ? `, salary rise ${p.salary}` : ""}`,
    customize: "Set my own numbers",
    custom: "My own",
    live: { pension: "Your pension", contribution: { employee: "Contribution", saver: "Deposit" } },
    title: "Calculation details",
    subtitle: "How it's worked out with your numbers, the fund year by year, and every assumption you can set yourself.",
    tabHow: "Step by step",
    tabYears: "Year by year",
    tabTune: "Assumptions",
    tune: {
      intro: "Move a number and the result above updates right away. If unsure, leave it: the scenario already uses sensible numbers.",
      fromPreset: (preset: string) => `Using the ${preset} scenario's numbers. Moving the investment return or salary growth switches to your own assumptions.`,
      custom: "You're using your own assumptions. Pick a scenario in the \"Adjust your plan\" card to go back to the defaults.",
    },
    tabActuarial: "Actuarial details",
    tabFaq: "FAQ",
    how: {
      intro: "These are the steps we use, with your own numbers.",
      salary: {
        title: "Your last salary",
        text: (p: { now: string; rate: string; years: number; final: string }) =>
          `Your salary is ${p.now} a month now. Rising ${p.rate} a year for ${p.years} years, your last salary before retiring is about ${p.final} a month.`,
      },
      benefit: {
        title: "Pension per year",
        text: (p: { rate: string; years: number; final: string; yearly: string; monthly: string }) =>
          `${p.rate} × ${p.years} years of service × last yearly salary (${p.final}) = ${p.yearly} a year, paid as ${p.monthly} a month.`,
      },
      target: {
        title: "The pension you want",
        text: (p: { today: string; years: number; monthly: string }) =>
          `${p.today} a month in today's money. With prices rising 3% a year for ${p.years} years, that's about ${p.monthly} a month when you retire.`,
      },
      targetTotal: {
        title: "The money you want",
        text: (p: { total: string; monthly: string; age: number }) =>
          `${p.total} in the account when you retire. That's enough to draw ${p.monthly} a month until age ${p.age}.`,
      },
      fundSaver: {
        title: "Money needed at retirement",
        text: (p: { monthly: string; factor: string; lump: string; r: number; payout: number; rate: string }) =>
          `${p.monthly} × ${p.factor} = ${p.lump}. The ${p.factor} is the value at retirement of Rp1 drawn at the start of every month from age ${p.r} to ${p.payout}, while the rest stays invested at ${p.rate} a year.`,
      },
      existing: {
        title: "Savings you already have",
        text: (p: { now: string; rate: string; grown: string; rest: string }) =>
          `${p.now} today, growing ${p.rate} a year, becomes about ${p.grown} by retirement. The rest, ${p.rest}, comes from deposits.`,
      },
      fund: {
        title: "Money needed at retirement",
        text: (p: { yearly: string; factor: string; lump: string; age: number; rate: string }) =>
          `${p.yearly} × ${p.factor} = ${p.lump}. ${p.factor} is the value of Rp1 a year, paid monthly for life from age ${p.age}, worked out from TMI 2023 survival chances and a ${p.rate} investment return.`,
      },
      contribEmployee: {
        title: "Contribution each month",
        text: (p: { e: number; r: number; monthly: string }) =>
          `That money is built up in equal amounts from age ${p.e} to ${p.r}, allowing for investment returns and survival chances. That comes to ${p.monthly} a month.`,
      },
      fundNow: {
        title: "Money that should already be there",
        text: (p: { years: number; value: string }) =>
          `The past ${p.years} years of contributions plus their investment returns: about ${p.value}.`,
      },
      contribSaverRising: {
        title: "Deposit each month",
        text: (p: { months: number; rate: string; growth: string; first: string; last: string }) =>
          `A deposit at the start of each month for ${p.months} months, raised by ${p.growth} each year along with your salary and earning ${p.rate} a year, reaches that amount. It starts at ${p.first} a month and ends at ${p.last} a month.`,
      },
      contribSaver: {
        title: "Deposit each month",
        text: (p: { months: number; rate: string; monthly: string }) =>
          `A fixed deposit at the start of each month for ${p.months} months, growing ${p.rate} a year, reaches that amount. That comes to ${p.monthly} a month.`,
      },
    },
    years: {
      age: "Age",
      salary: "Salary / month",
      contribEmployee: "Contribution / month",
      contribSaver: "Deposit / month",
      fund: "Fund at start of year",
      now: "now",
      retire: "retire",
    },
    actuarial: {
      intro:
        "The full actuarial working, with three funding methods: EAN, AAN and PUC. The numbers on this page use EAN.",
      sections: {
        methods: {
          title: "Method comparison",
          text: "Each method's contribution and liability at your age, with charts and a year-by-year table.",
        },
        formula: { title: "Formulas", text: "Every step as a formula, with your own numbers." },
        commutation: { title: "Commutation table", text: "TMI 2023 survival and the commutation values for every age." },
        methodology: { title: "Methodology", text: "The modelling choices behind these numbers, and what is left out." },
      },
    },
  },
  methods: {
    ean: "Level contributions from the entry age, spread evenly over the working life.",
    aan: "Starts from the benefit already earned; the rest is spread evenly from today.",
    puc: "Benefit is earned year by year of service; contributions follow the PVFB.",
  },
  methodology: {
    groups: [
      {
        title: "Basis",
        items: [
          { title: "Mortality and interest", text: "TMI 2023 by sex. One interest rate before and after retirement." },
          {
            title: "Pension benefit",
            text: "Accrual rate × years of service × salary in the year before retirement, paid monthly in advance for life with no increases.",
          },
          { title: "Monthly annuity", text: "Woolhouse's approximation: äᵣ⁽¹²⁾ ≈ Nᵣ/Dᵣ − 11/24." },
        ],
      },
      {
        title: "Funding methods",
        items: [
          { title: "EAN", text: "The same rupiah contribution every year, not a level percent of salary." },
          { title: "PUC", text: "The projected benefit from the final salary, earned in proportion to service." },
          { title: "AAN", text: "The initial liability at the valuation age is the PUC one; the rest is spread in level rupiah to retirement." },
        ],
      },
      {
        title: "Limits",
        items: [
          {
            title: "The numbers on this page",
            text: "The monthly contribution is the EAN normal cost divided by 12. Today's money uses 3% inflation a year. Enough means 70% of the last salary.",
          },
          { title: "Not modelled", text: "Leaving the job, disability, a death benefit before retirement, pension increases, fees and tax." },
          {
            title: "Testing",
            text: "The commutation table, the benefit, EAN and PUC are checked automatically against danapensiun, the thesis app this engine comes from.",
          },
        ],
      },
    ],
  },
  detail: {
    sameAgeNote: (x: number) =>
      `The plan starts at the current age (${x}), so no method has an actuarial liability yet and AAN equals EAN. The methods differ when the joining age is below the current age.`,
    benefitYear: "Yearly pension benefit",
    benefitYearNote: (p: { monthly: string; r: number }) => `Paid monthly at ${p.monthly} for life from age ${p.r}`,
    lumpAt: (r: number) => `Money needed at age ${r}`,
    lumpNote: (annuity: string) => `Bᵣ × life annuity ${annuity}`,
    pvfbAt: (x: number) => `Present value of benefits at age ${x}`,
    pvfbNote: (r: number) => `That money, discounted for interest and survival to age ${r}`,
    compareHeading: (x: number) => `Methods compared at age ${x}`,
    nc: "Normal cost per year (NC)",
    al: "Actuarial liability (AL)",
    future: (p: { x: number; last: number }) => `Total contributions, age ${p.x} to ${p.last}, without interest`,
    ncChartTitle: "Normal cost by age",
    ncChartDesc: (x: number) => `Yearly contribution under each method. AAN starts at the valuation age ${x}.`,
    alChartTitle: "Actuarial liability by age",
    alChartDesc: "The fund that should be in place at each age",
    interpretTitle: "What this shows",
    ranked: (a: ReactNode, b: ReactNode, c: ReactNode) => (
      <>
        {a}, then {b}, then {c}
      </>
    ),
    pattern: (p: { ean: string; aan: string; x: number; pucFrom: string; pucTo: string }) => (
      <>
        <span className="font-medium">Contribution pattern.</span> The <strong>EAN</strong> contribution is a level{" "}
        {p.ean} a year from the entry age. The <strong>AAN</strong> contribution is a level {p.aan} a year from age{" "}
        {p.x}. The <strong>PUC</strong> contribution rises from {p.pucFrom} to {p.pucTo} near retirement.
      </>
    ),
    alNow: (x: number, ranked: ReactNode) => (
      <>
        <span className="font-medium">Liability now (age {x}).</span> Largest: {ranked}. The AAN liability equals PUC
        because AAN starts from the benefit already earned.
      </>
    ),
    ncNow: (x: number, ranked: ReactNode) => (
      <>
        <span className="font-medium">Contribution now (age {x}).</span> Lowest: {ranked}.
      </>
    ),
    futureTotal: (ranked: ReactNode) => (
      <>
        <span className="font-medium">Total contributions to retirement.</span> Lowest: {ranked}. Every method reaches
        the same fund at retirement; they differ in when the contributions are paid.
      </>
    ),
    tableTitle: "Year-by-year table",
    tableDesc: (p: { e: number; last: number; x: number }) =>
      `Actuarial values from the entry age (${p.e}) to ${p.last}. The valuation age (${p.x}) is highlighted.`,
    age: "Age",
  },
  formula: {
    assumptions: (T: TexFn, p: { i: string; s: string; sex: string; e: number; x: number; r: number }) => (
      <>
        Assumptions: interest {T("i")} = {p.i}, salary increase {T("s")} = {p.s}, TMI 2023 {p.sex.toLowerCase()},
        entry age {T("e")} = {p.e}, valuation age {T("x")} = {p.x}, retirement age {T("r")} = {p.r}. The benefit is
        paid monthly in advance for life.
      </>
    ),
    result: "Result",
    benefitTitle: "Yearly pension benefit",
    targetNote: "The goal is used directly: 12 times the monthly goal.",
    salaryCaption: "Projected salary in the year before retirement, from today's yearly salary",
    benefitCaption: "Yearly pension benefit",
    monthlyCaption: "Paid monthly",
    lumpTitle: (r: number) => `Money needed at age ${r}`,
    lumpNote: "A life annuity paid monthly in advance, using Woolhouse's approximation.",
    pvfbTitle: (x: number) => `Present value of benefits at age ${x}`,
    ncTitle: (x: number) => `Normal cost at age ${x}`,
    eanNote: "One level contribution from the entry age to retirement that pays for the PVFB at entry.",
    aanNote:
      "At the valuation age the liability is the benefit already earned (as in PUC). The rest of the PVFB is spread as a level contribution until retirement.",
    alTitle: (x: number) => `Actuarial liability at age ${x}`,
  },
  commutation: {
    title: "Commutation table",
    desc: (p: { sex: string; rate: string }) =>
      `TMI 2023 ${p.sex.toLowerCase()}, interest ${p.rate}. Entry, valuation and retirement ages are marked.`,
    legendTitle: "Columns",
    legendDesc: (T: TexFn) => (
      <>
        {T("q_x")} comes straight from TMI 2023. The other columns are recalculated whenever the interest rate changes,
        because the discount factor {T("v")} changes with it.
      </>
    ),
    columns: {
      qx: {
        name: "Probability of death",
        desc: (T: TexFn) => <>The chance that someone aged {T("x")} dies within a year (TMI 2023 data).</>,
      },
      px: {
        name: "Probability of survival",
        desc: (T: TexFn) => (
          <>
            The chance that someone aged {T("x")} lives to {T("x + 1")}.
          </>
        ),
      },
      lx: {
        name: "Number alive",
        desc: (T: TexFn) => <>From a starting cohort of {T("l_0 = 100{,}000")}, built year by year.</>,
      },
      Dx: {
        name: "Discounted commutation",
        desc: (T: TexFn) => (
          <>
            {T("l_x")} discounted with {T("v = 1/(1 + i)")}.
          </>
        ),
      },
      Nx: {
        name: "Cumulative commutation",
        desc: (T: TexFn) => (
          <>
            The sum of {T("D")} from age {T("x")} to the end of the table {T("\\omega")}; used for annuities.
          </>
        ),
      },
    },
  },
};
