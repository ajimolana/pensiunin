import type { ReactNode } from "react";

/** Renders a TeX snippet. Passed in by the caller so this file never pulls KaTeX into the main bundle. */
export type TexFn = (tex: string) => ReactNode;

const strong = (children: ReactNode) => <strong className="text-foreground">{children}</strong>;

export const id = {
  app: {
    tagline: "Kenali dana pensiunmu",
    loading: "Memuat",
    themeDark: "Mode gelap",
    themeLight: "Mode terang",
    language: "Bahasa",
    home: "Kembali ke awal",
    madeBy: "Dibuat oleh",
  },
  errors: {
    valuationNotBeforeRetirement: "Umur sekarang harus di bawah umur pensiun.",
    retirementNotAfterEntry: "Umur pensiun harus di atas umur mulai ikut program.",
  },
  units: {
    perMonth: "/ bulan",
    lumpSum: "sekaligus",
    or: "atau",
    age: (n: number | string) => `Umur ${n}`,
    ageTick: (n: number) => `${n} th`,
    now: "Sekarang",
    fund: "Dana",
    legend: "Legenda",
  },
  sex: { L: "Laki-laki", P: "Perempuan" },
  presets: {
    careful: { label: "Hati-hati", blurb: "Lebih aman, hasil investasi rendah." },
    moderate: { label: "Sedang", blurb: "Perkiraan wajar untuk umumnya." },
    optimistic: { label: "Optimis", blurb: "Lebih berisiko, hasil investasi tinggi." },
  },
  welcome: {
    title: "Pensiun nanti, cukup nggak ya?",
    text: "Cukup jawab beberapa pertanyaan ringan, sekitar 2 menit, lalu lihat gambaran pensiunmu.",
    start: "Yuk, mulai",
    resume: "Lihat hasil terakhirku",
    points: [
      { title: "Pensiun bulananmu", text: "Perkiraan uang yang kamu terima tiap bulan setelah berhenti bekerja." },
      { title: "Yang perlu disiapkan", text: "Berapa yang perlu disisihkan tiap bulan untuk mencapainya." },
      { title: "Cukup atau belum?", text: "Dibandingkan dengan gajimu, lengkap dengan langkah yang bisa langsung kamu ambil." },
    ],
    trust: [
      "Memakai data harapan hidup orang Indonesia (TMI 2023)",
      "Bukan nasihat keuangan, hanya gambaran yang jelas",
    ],
  },
  quiz: {
    explain: "Penjelasan",
    back: "Kembali",
    next: "Lanjut",
    skip: "Lewati",
    finish: "Lihat hasilku",
    jumpToResult: "Langsung lihat hasil",
    progress: (n: number, total: number) => `${n} dari ${total}`,
    exit: "Keluar ke halaman awal",
    moneyPlaceholder: "0",
    decrease: (label: string) => `Kurangi ${label.toLowerCase()}`,
    increase: (label: string) => `Tambah ${label.toLowerCase()}`,
    errors: {
      required: "Jawab ini dulu, ya.",
      age: (min: number, max: number) => `Isi umur antara ${min} dan ${max}.`,
      joinedYears: (max: number) => `Isi antara 0 dan ${max} tahun.`,
      money: (min: string) => `Isi paling sedikit Rp ${min}.`,
    },
    name: {
      title: "Kenalan dulu, yuk. Siapa namamu?",
      help: "Boleh dilewati. Biar terasa lebih akrab saja.",
      label: "Nama panggilan",
      placeholder: "mis. Budi",
    },
    situation: {
      title: (name: string) => (name ? `Hai, ${name}! Pensiunmu nanti dari mana?` : "Pensiunmu nanti dari mana?"),
      help: "Jawabanmu menentukan cara kami menghitung.",
      employee: {
        title: "Dana pensiun dari tempat kerja",
        text: "Nanti kantor membayar pensiun berdasarkan gaji dan lama kerjamu.",
      },
      saver: { title: "Tabungan pensiun sendiri", text: "Aku ingin tahu berapa yang perlu kutabung sendiri." },
      unsure: "Ragu? Pilih “tabungan pensiun sendiri”. Nanti bisa diganti kapan saja.",
    },
    about: {
      title: "Ceritakan sedikit tentang dirimu",
      sex: "Jenis kelamin",
      sexWhyText:
        "Rata-rata perempuan hidup lebih lama daripada laki-laki, menurut Tabel Mortalita Indonesia (TMI) 2023. Makin panjang umur setelah pensiun, makin lama uangnya harus cukup, jadi hitungannya ikut berbeda.",
      age: "Umur",
    },
    retire: {
      title: "Mau pensiun di umur berapa?",
      help: "Di Indonesia, umur pensiun di kebanyakan kantor antara 55 dan 58. Pilih salah satu atau atur sendiri.",
      label: "Umur pensiun",
      yearsLeft: (n: number) => `Itu ${n} tahun lagi.`,
      service: (n: number) => `Saat itu masa kerjamu ${n} tahun.`,
    },
    join: {
      link: "Sudah ikut sejak beberapa tahun lalu?",
      label: "Sudah ikut (tahun)",
    },
    salary: {
      title: "Berapa gajimu per bulan sekarang?",
      helpEmployee: "Pakai gaji pokok, tanpa tunjangan.",
      helpSaver: "Gaji bersih (take home pay) juga boleh.",
      label: "Gaji per bulan",
    },
    benefit: {
      title: "Berapa besar pensiun dari kantormu?",
      help: "Kebanyakan dana pensiun kantor memakai rumus: persentase × masa kerja × gaji terakhir. Angkanya ada di peraturan dana pensiun.",
      unknown: { title: "Belum tahu", text: "Pakai angka yang umum: 2,5% per tahun kerja." },
      known: { title: "Tahu", text: "Sesuaikan dengan peraturan kantorku." },
      label: "Persentase per tahun kerja",
      example: (p: { rate: string; years: number; share: string }) =>
        `Dengan ${p.rate} × ${p.years} tahun kerja, pensiunmu sekitar ${p.share} dari gaji terakhir.`,
    },
    savings: {
      title: "Sudah punya tabungan untuk pensiun?",
      helpSaver: "Misalnya tabungan, deposito, reksa dana, atau DPLK yang memang kamu siapkan untuk pensiun.",
      helpEmployee: "Di luar dana pensiun kantor, misalnya tabungan, deposito, reksa dana, atau DPLK pribadi untuk pensiun.",
      label: "Tabungan pensiun",
      no: { title: "Belum punya", text: "Lanjut tanpa tabungan." },
      yes: { title: "Sudah punya", text: "Tabungan yang disiapkan untuk pensiun." },
      none: "Belum ada",
    },
    target: {
      title: "Setelah pensiun, ingin hidup seperti apa?",
      help: "Pilih yang paling mendekati, atau ketik jumlahnya sendiri.",
      modeLabel: "Pilih salah satu cara",
      modes: { monthly: "Pensiun per bulan", total: "Total saat pensiun" },
      todayNote: "Pakai nilai uang hari ini. Kenaikan harga sampai kamu pensiun sudah kami hitung.",
      totalLabel: "Total saat pensiun",
      totalNote: (p: { monthly: string; age: number }) =>
        `Cukup untuk diambil sekitar ${p.monthly} per bulan (nilai uang hari ini) sampai umur ${p.age}.`,
      options: {
        simple: "Sederhana",
        comfortable: "Nyaman",
        same: "Sama seperti sekarang",
      },
      share: (share: number) => `${share}% dari gaji sekarang`,
      custom: "Atau ketik jumlah per bulan",
      label: "Target pensiun per bulan",
    },
    /** Labels of the rates set by hand on the result page; the questions no longer ask them. */
    assumptions: {
      interest: "Hasil investasi per tahun",
      interestTip:
        "Persentase pertumbuhan dana setiap tahun dari investasi. Makin tinggi, makin kecil setoran yang dibutuhkan, tapi makin besar risiko tidak tercapai.",
      salaryIncrease: "Kenaikan gaji per tahun",
      salaryIncreaseTip:
        "Perkiraan rata-rata kenaikan gaji per tahun sampai pensiun. Pensiun dihitung dari gaji terakhir, jadi kenaikan gaji ikut menaikkan pensiun.",
      salaryIncreaseTipSaver:
        "Perkiraan rata-rata kenaikan gaji per tahun. Setoranmu ikut naik sebesar itu, jadi porsinya dari gaji tetap sama.",
    },
    summary: {
      title: "Jawabanmu",
      text: "Klik salah satu untuk mengubah.",
      empty: "Belum diisi",
      skipped: "Dilewati",
      labels: {
        name: "Nama",
        situation: "Sumber pensiun",
        about: "Tentang kamu",
        retire: "Umur pensiun",
        salary: "Gaji per bulan",
        savings: "Tabungan",
        benefit: "Target",
        target: "Target",
      },
      employee: "Dana pensiun kantor",
      saver: "Menabung sendiri",
      ageValue: (n: number) => `umur ${n}`,
      ofLastSalary: (share: string) => `${share} dari gaji terakhir`,
      perMonth: (v: string) => `${v} / bulan`,
      total: (v: string) => `${v} total`,
    },
    loading: {
      title: "Sedang menghitung pensiunmu…",
      steps: ["Mengecek harapan hidup", "Menghitung kenaikan gajimu", "Menghitung setoran yang dibutuhkan"],
    },
  },
  story: {
    hello: (name: string) => (name ? `Gambaran pensiunmu, ${name}` : "Gambaran pensiunmu"),
    intro: "Dihitung dari jawabanmu. Angka utamanya memakai nilai uang hari ini supaya gampang dibayangkan.",
    receive: (r: number) => `Mulai umur ${r}, kamu akan menerima sekitar`,
    forLife: "tiap bulan, seumur hidup",
    untilAge: (age: number) => `tiap bulan, sampai umur ${age}`,
    todayNote: "dalam nilai uang hari ini",
    same: {
      now: "Hari ini",
      later: (year: number) => `Tahun ${year}`,
      equals: "senilai dengan",
      text: "Nominal hari ini dan nanti daya belinya sama. Harga naik sekitar 3% per tahun, jadi nominal yang kamu terima nanti lebih besar.",
    },
    howLong: (p: { age: number; years: number }) =>
      `Dibayar selama kamu hidup, berapa pun umurmu nanti. Rata-rata orang seusiamu hidup sampai sekitar umur ${p.age}, jadi kira-kira ${p.years} tahun menerima pensiun.`,
    howLongSaver: (p: { payout: number; age: number }) =>
      `Uangnya direncanakan cukup sampai umur ${p.payout}, lebih lama dari rata-rata orang seusiamu (sekitar ${p.age}). Jadi tetap aman kalau kamu panjang umur.`,
    takesTitle: "Yang perlu disiapkan",
    takesTitleEmployee: "Iuran ke dana pensiun",
    employeeTakes: (share: string) =>
      `Uang yang masuk ke dana pensiun kantormu tiap bulan (sekitar ${share} gajimu). Kantor yang membayarnya, kadang sebagian dipotong dari gajimu.`,
    saverTakes: (p: { share: string; years: number }) =>
      `Sisihkan sebanyak ini tiap bulan (≈${p.share} gajimu) selama ${p.years} tahun ke depan.`,
    saverTakesRising: (p: { share: string; growth: string; years: number }) =>
      `Sisihkan sebanyak ini tiap bulan di tahun ini (≈${p.share} gajimu). Naikkan ${p.growth} setiap tahun seiring kenaikan gaji, selama ${p.years} tahun ke depan.`,
    joinLater: (p: { age: number; years: number }) => `Mulai umur ${p.age}, saat kamu ikut program ${p.years} tahun lagi.`,
    alreadyEnough: "Tabunganmu sekarang sudah cukup untuk target ini, asal dibiarkan berkembang sampai pensiun. Setoran tambahan jadi dana cadangan.",
    checkTitle: "Cukup atau belum?",
    replacement: (share: string) => <>Pensiunmu sekitar {strong(share)} dari gaji terakhirmu.</>,
    replacementWithSavings: (share: string) => <>Pensiun dan tabunganmu sekitar {strong(share)} dari gaji terakhirmu.</>,
    burden: (share: string) => <>Setoranmu sekitar {strong(share)} dari gajimu sekarang.</>,
    need: {
      need: "Target",
      needHint: "70% gaji terakhir",
      savings: "Dari tabunganmu",
      savingsTip: (age: number) =>
        `Tabunganmu sekarang, dikembangkan sampai pensiun lalu diambil tiap bulan sampai umur ${age}.`,
      short: "Kekurangan",
      over: "Kelebihan",
      even: "Tepat sesuai target",
    },
    bands: { employee: ["Kurang", "Hampir", "Cukup"], saver: ["Ringan", "Sedang", "Berat"] },
    ways: { employee: "Cara menutup kekurangan", saver: "Cara meringankan setoran" },
    later: (p: { years: number; age: number }) => `Pensiun ${p.years} tahun lebih lambat (umur ${p.age})`,
    laterEmployee: (share: string) => `Pensiunmu jadi sekitar ${share} dari gaji terakhir.`,
    laterSaver: (share: string) => `Setoranmu jadi sekitar ${share} dari gaji.`,
    journey: {
      title: "Perkembangan danamu",
      employee:
        "Dana terkumpul sampai kamu pensiun, lalu dipakai membayar pensiunmu tiap bulan. Dana ini dikelola bersama peserta lain, jadi pensiunmu tetap dibayar walaupun kamu hidup lebih lama dari rata-rata.",
      saver: (p: { payout: number; avg: number }) =>
        `Tabunganmu bertambah sampai pensiun, lalu diambil tiap bulan sampai umur ${p.payout}. Itu lebih lama dari rata-rata (${p.avg}), supaya uangnya tidak habis kalau kamu panjang umur.`,
      futureNote: "Angka di grafik memakai nominal masa depan.",
      have: "Dana pensiunmu",
      need: "Dibutuhkan untuk 70% gaji terakhir",
      retired: "Masa pensiun",
      average: (age: number) => `Rata-rata ${age} th`,
      runsOut: (age: number) => `Sampai ${age} th`,
    },
    verdict: {
      employee: {
        good: { label: "Pensiunmu sudah cukup", text: "Biasanya disarankan sekitar 70% dari gaji terakhir supaya gaya hidup tetap terjaga. Kamu sudah mencapainya." },
        ok: { label: "Pensiunmu hampir cukup", text: "Masih di bawah 70% yang biasa disarankan. Menabung sedikit tambahan bisa menutup kekurangannya." },
        low: { label: "Pensiunmu belum cukup", text: "Masih jauh di bawah 70% yang biasa disarankan. Menabung tambahan mulai sekarang akan sangat membantu." },
      },
      saver: {
        good: { label: "Setoranmu masih ringan", text: "Di bawah 15% dari gaji, ini kebiasaan menabung yang sehat." },
        ok: { label: "Setoranmu perlu komitmen", text: "Jumlahnya lumayan besar. Mulai lebih awal atau pensiun sedikit lebih lambat bisa memperkecilnya." },
        low: { label: "Setoranmu cukup berat", text: "Ini bagian yang besar dari gajimu. Coba pensiun lebih lambat, turunkan target, atau mulai dari yang kamu mampu lalu naikkan pelan-pelan." },
      },
    },
    gap: {
      title: (amount: string) => `Menabung tambahan ${amount} / bulan`,
      text: "Mulai sekarang, di luar yang sudah ada, misalnya di reksa dana atau DPLK.",
    },
    lower: (amount: string) => `Turunkan target jadi ${amount}`,
    tryTarget: "Coba target ini",
    tryAge: (age: number) => `Coba umur ${age}`,
    print: {
      fileName: (name: string) => (name ? `Ringkasan pensiun ${name}` : "Ringkasan pensiun"),
      madeOn: (date: string) => `Pensiunin, ${date}`,
      answers: "Jawaban dan asumsi",
    },
    delay: {
      employee: (p: { years: number; then: string; now: string }) =>
        `Kalau baru mulai ${p.years} tahun lagi, tabungan tambahannya jadi ${p.then} / bulan, bukan ${p.now}.`,
      saver: (p: { years: number; then: string; now: string }) =>
        `Kalau baru mulai ${p.years} tahun lagi, setoranmu jadi ${p.then} dari gaji, bukan ${p.now}.`,
    },
    tipsTitle: "Tips",
    tips: {
      employee: [
        "Hitungan ini makin tepat kalau persentasenya sama dengan peraturan dana pensiun kantormu.",
        "BPJS Ketenagakerjaan (JHT dan Jaminan Pensiun) terpisah dari hitungan ini, jadi itu tambahan untukmu.",
      ],
      saver: [
        "Pasang transfer otomatis ke tabungan atau reksa dana setiap tanggal gajian, supaya tidak lupa.",
        "Mulai beberapa tahun lebih awal bisa membuat setoran bulanan jauh lebih kecil.",
        "Setelah pensiun, ambil dananya sedikit demi sedikit atau beli anuitas supaya tetap ada pemasukan tiap bulan.",
      ],
      inflation: "Harga naik setiap tahun. Cek ulang rencanamu setahun sekali, dan tambah tabunganmu saat gaji naik.",
    },
    assumptionsLine: (p: { rate: string; salary: string | null }) =>
      `Hasil investasi ${p.rate}${p.salary ? `, gaji naik ${p.salary}` : ""} per tahun.`,
    faqTitle: "Pertanyaan yang sering ditanyakan",
    faq: [
      {
        q: "Kenapa ada angka bulanan dan angka sekaligus?",
        a: "Nilainya sama. Angka sekaligus adalah jumlah uang yang dibutuhkan saat pensiun untuk membayar semua pensiun bulanan itu.",
      },
      {
        q: "Apa maksud nilai uang hari ini?",
        a: "Harga barang naik tiap tahun, jadi Rp 1 juta di tahun pensiunmu nanti bisa membeli lebih sedikit daripada sekarang. Angka utama kami ubah ke nilai hari ini supaya mudah dibandingkan dengan gajimu sekarang. Angka sekaligus dan grafik memakai nominal masa depan, yaitu angka yang nanti benar-benar tertulis.",
      },
      {
        q: "Kenapa jenis kelamin dan umur berpengaruh?",
        a: "Perhitungannya memakai Tabel Mortalita Indonesia (TMI) 2023, yaitu data peluang hidup orang Indonesia per umur. Makin panjang rata-rata hidup setelah pensiun, makin besar dana yang dibutuhkan.",
      },
      {
        q: "Apa itu hasil investasi?",
        a: "Keuntungan yang didapat dana setiap tahun dari investasi, misalnya deposito, obligasi, atau saham. Makin tinggi hasilnya, makin kecil setoran yang dibutuhkan, tapi tidak ada yang dijamin.",
      },
      {
        q: "Dari mana angka-angka ini?",
        a: "Dari cara hitung yang dipakai aktuaris untuk menilai dana pensiun, dengan data harapan hidup TMI 2023. Besar pensiun yang sebenarnya tetap mengikuti peraturan dana pensiun kantormu.",
      },
    ],
    adjustTitle: "Ubah jawaban",
    edit: "Kembali ke pertanyaan",
    restart: "Mulai ulang",
    restartConfirm: "Semua jawabanmu akan dihapus dari perangkat ini.",
    restartYes: "Ya, hapus dan mulai lagi",
    cancel: "Batal",
    method: "Dihitung dengan metode aktuaria yang dipakai dana pensiun di Indonesia dan data harapan hidup TMI 2023.",
    notAdvice: "Ini simulasi untuk gambaran umum, bukan nasihat keuangan.",
  },
  deep: {
    whatIfTitle: "Sesuaikan rencana",
    retireAge: "Umur pensiun",
    scenario: "Skenario",
    rates: (p: { rate: string; salary: string | null }) => `Hasil investasi ${p.rate}${p.salary ? `, gaji naik ${p.salary}` : ""}`,
    customize: "Atur angka sendiri",
    custom: "Asumsi sendiri",
    live: { pension: "Pensiunmu", contribution: { employee: "Iuran", saver: "Setoran" } },
    title: "Rincian perhitungan",
    subtitle: "Cara hitung dengan angkamu, perkembangan dana tiap tahun, dan semua asumsi yang bisa kamu atur sendiri.",
    tabHow: "Langkah hitung",
    tabYears: "Per tahun",
    tabTune: "Asumsi",
    tune: {
      intro: "Geser angkanya, hasil di atas langsung berubah. Kalau ragu, biarkan saja: skenario yang dipilih sudah memakai angka yang wajar.",
      fromPreset: (preset: string) => `Sekarang memakai angka skenario ${preset}. Kalau kamu menggeser hasil investasi atau kenaikan gaji, skenarionya berubah jadi asumsi sendiri.`,
      custom: "Kamu sedang memakai asumsi sendiri. Pilih salah satu skenario di kartu \"Sesuaikan rencana\" untuk kembali ke angka bawaan.",
    },
    tabActuarial: "Detail aktuaria",
    tabFaq: "Tanya jawab",
    how: {
      intro: "Ini langkah-langkah hitungannya, dengan angkamu sendiri.",
      salary: {
        title: "Gaji terakhirmu",
        text: (p: { now: string; rate: string; years: number; final: string }) =>
          `Gajimu sekarang ${p.now} per bulan. Kalau naik ${p.rate} per tahun selama ${p.years} tahun, gaji terakhirmu sebelum pensiun sekitar ${p.final} per bulan.`,
      },
      benefit: {
        title: "Pensiun per tahun",
        text: (p: { rate: string; years: number; final: string; yearly: string; monthly: string }) =>
          `${p.rate} × ${p.years} tahun kerja × gaji terakhir setahun (${p.final}) = ${p.yearly} per tahun, atau ${p.monthly} per bulan.`,
      },
      target: {
        title: "Pensiun yang kamu inginkan",
        text: (p: { today: string; years: number; monthly: string }) =>
          `${p.today} per bulan dalam nilai uang hari ini. Dengan harga naik 3% per tahun selama ${p.years} tahun, nominalnya jadi sekitar ${p.monthly} per bulan saat kamu pensiun.`,
      },
      targetTotal: {
        title: "Dana yang ingin kamu kumpulkan",
        text: (p: { total: string; monthly: string; age: number }) =>
          `${p.total} terkumpul saat pensiun. Jumlah itu cukup untuk diambil ${p.monthly} per bulan sampai umur ${p.age}.`,
      },
      fundSaver: {
        title: "Dana yang dibutuhkan saat pensiun",
        text: (p: { monthly: string; factor: string; lump: string; r: number; payout: number; rate: string }) =>
          `${p.monthly} × ${p.factor} = ${p.lump}. Angka ${p.factor} adalah nilai saat pensiun dari Rp1 yang diambil tiap awal bulan dari umur ${p.r} sampai ${p.payout}, sementara sisanya tetap diinvestasikan dengan hasil ${p.rate} per tahun.`,
      },
      existing: {
        title: "Tabungan yang sudah ada",
        text: (p: { now: string; rate: string; grown: string; rest: string }) =>
          `${p.now} hari ini, bertambah ${p.rate} per tahun, jadi sekitar ${p.grown} saat pensiun. Sisanya, ${p.rest}, dikumpulkan dari setoran.`,
      },
      fund: {
        title: "Dana yang dibutuhkan saat pensiun",
        text: (p: { yearly: string; factor: string; lump: string; age: number; rate: string }) =>
          `${p.yearly} × ${p.factor} = ${p.lump}. Angka ${p.factor} adalah nilai Rp1 per tahun yang dibayar bulanan seumur hidup mulai umur ${p.age}, dihitung dari peluang hidup TMI 2023 dan hasil investasi ${p.rate}.`,
      },
      contribEmployee: {
        title: "Iuran setiap bulan",
        text: (p: { e: number; r: number; monthly: string }) =>
          `Dana itu dicicil dengan jumlah yang sama dari umur ${p.e} sampai ${p.r}, dengan memperhitungkan hasil investasi dan peluang hidup. Hasilnya ${p.monthly} per bulan.`,
      },
      fundNow: {
        title: "Dana yang seharusnya sudah ada",
        text: (p: { years: number; value: string }) =>
          `Iuran selama ${p.years} tahun terakhir beserta hasil investasinya: sekitar ${p.value}.`,
      },
      contribSaverRising: {
        title: "Setoran setiap bulan",
        text: (p: { months: number; rate: string; growth: string; first: string; last: string }) =>
          `Setoran tiap awal bulan selama ${p.months} bulan, dinaikkan ${p.growth} setiap tahun seiring kenaikan gaji dan tumbuh ${p.rate} per tahun, akan mencapai dana itu. Dimulai dari ${p.first} per bulan dan berakhir di ${p.last} per bulan.`,
      },
      contribSaver: {
        title: "Setoran setiap bulan",
        text: (p: { months: number; rate: string; monthly: string }) =>
          `Setoran tetap tiap awal bulan selama ${p.months} bulan, bertambah ${p.rate} per tahun, akan mencapai dana itu. Hasilnya ${p.monthly} per bulan.`,
      },
    },
    years: {
      age: "Umur",
      salary: "Gaji / bulan",
      contribEmployee: "Iuran / bulan",
      contribSaver: "Setoran / bulan",
      fund: "Dana di awal tahun",
      now: "sekarang",
      retire: "pensiun",
    },
    actuarial: {
      intro:
        "Hitungan lengkap ala aktuaris dengan tiga metode pendanaan: EAN, AAN dan PUC. Angka di halaman ini memakai EAN.",
      sections: {
        methods: {
          title: "Perbandingan metode",
          text: "Iuran dan kewajiban tiap metode di umurmu, dengan grafik dan tabel per tahun.",
        },
        formula: { title: "Formula", text: "Setiap langkah hitung sebagai rumus, dengan angkamu sendiri." },
        commutation: { title: "Tabel komutasi", text: "Peluang hidup TMI 2023 dan nilai komutasinya untuk setiap umur." },
        methodology: { title: "Metodologi", text: "Pilihan model di balik angka ini, dan apa yang tidak dihitung." },
      },
    },
  },
  methods: {
    ean: "Iuran tetap sejak umur masuk, dibagi rata sepanjang masa kerja.",
    aan: "Mulai dari manfaat yang sudah terkumpul; sisanya dibagi rata dari umur sekarang.",
    puc: "Manfaat diakui per tahun masa kerja; iuran mengikuti PVFB.",
  },
  methodology: {
    groups: [
      {
        title: "Dasar hitungan",
        items: [
          { title: "Mortalita dan bunga", text: "TMI 2023 sesuai jenis kelamin. Satu suku bunga untuk masa kerja dan masa pensiun." },
          {
            title: "Manfaat pensiun",
            text: "Persentase manfaat × masa kerja × gaji setahun sebelum pensiun, dibayar bulanan di muka seumur hidup tanpa kenaikan.",
          },
          { title: "Anuitas bulanan", text: "Pendekatan Woolhouse: äᵣ⁽¹²⁾ ≈ Nᵣ/Dᵣ − 11/24." },
        ],
      },
      {
        title: "Metode pendanaan",
        items: [
          { title: "EAN", text: "Iuran sama besar dalam rupiah tiap tahun, bukan persentase tetap dari gaji." },
          { title: "PUC", text: "Manfaat proyeksi dari gaji akhir, diakui sebanding masa kerja." },
          { title: "AAN", text: "Kewajiban awal di umur valuasi memakai PUC; sisanya dibagi rata dalam rupiah sampai pensiun." },
        ],
      },
      {
        title: "Batasan",
        items: [
          {
            title: "Angka di halaman ini",
            text: "Iuran bulanan adalah iuran normal EAN dibagi 12. Nominal hari ini memakai inflasi 3% per tahun. Ukuran cukup: 70% gaji terakhir.",
          },
          { title: "Tidak dihitung", text: "Keluar kerja, cacat, manfaat meninggal sebelum pensiun, kenaikan pensiun, biaya dan pajak." },
          {
            title: "Pengujian",
            text: "Tabel komutasi, manfaat, EAN dan PUC dicocokkan otomatis dengan danapensiun, aplikasi skripsi asal mesin hitung ini.",
          },
        ],
      },
    ],
  },
  detail: {
    sameAgeNote: (x: number) =>
      `Program dimulai di umur sekarang (${x}), jadi ketiga metode belum punya kewajiban aktuaria dan AAN sama dengan EAN. Perbedaan metode terlihat jika umur mulai ikut program lebih kecil dari umur sekarang.`,
    benefitYear: "Manfaat pensiun per tahun",
    benefitYearNote: (p: { monthly: string; r: number }) =>
      `Dibayar bulanan ${p.monthly} seumur hidup mulai umur ${p.r}`,
    lumpAt: (r: number) => `Nilai sekaligus di umur ${r}`,
    lumpNote: (annuity: string) => `Bᵣ × anuitas seumur hidup ${annuity}`,
    pvfbAt: (x: number) => `Nilai sekarang manfaat di umur ${x}`,
    pvfbNote: (r: number) => `Nilai sekaligus didiskon dengan bunga dan peluang hidup sampai umur ${r}`,
    compareHeading: (x: number) => `Perbandingan metode di umur ${x}`,
    nc: "Iuran normal per tahun (NC)",
    al: "Kewajiban aktuaria (AL)",
    future: (p: { x: number; last: number }) => `Total iuran umur ${p.x} sampai ${p.last}, tanpa bunga`,
    ncChartTitle: "Iuran normal per umur",
    ncChartDesc: (x: number) => `Iuran tahunan tiap metode. AAN dimulai di umur valuasi ${x}.`,
    alChartTitle: "Kewajiban aktuaria per umur",
    alChartDesc: "Dana yang seharusnya sudah terkumpul pada tiap umur",
    interpretTitle: "Ringkasan interpretasi",
    ranked: (a: ReactNode, b: ReactNode, c: ReactNode) => (
      <>
        {a}, diikuti {b}, lalu {c}
      </>
    ),
    pattern: (p: { ean: string; aan: string; x: number; pucFrom: string; pucTo: string }) => (
      <>
        <span className="font-medium">Pola iuran.</span> Iuran <strong>EAN</strong> tetap {p.ean} per tahun sejak
        umur masuk. Iuran <strong>AAN</strong> tetap {p.aan} per tahun mulai umur {p.x}. Iuran <strong>PUC</strong>{" "}
        naik dari {p.pucFrom} menjadi {p.pucTo} menjelang pensiun.
      </>
    ),
    alNow: (x: number, ranked: ReactNode) => (
      <>
        <span className="font-medium">Kewajiban saat ini (umur {x}).</span> Terbesar: {ranked}. Kewajiban AAN sama
        dengan PUC karena AAN memulai dari manfaat yang sudah terkumpul.
      </>
    ),
    ncNow: (x: number, ranked: ReactNode) => (
      <>
        <span className="font-medium">Iuran saat ini (umur {x}).</span> Terendah: {ranked}.
      </>
    ),
    futureTotal: (ranked: ReactNode) => (
      <>
        <span className="font-medium">Total iuran sampai pensiun.</span> Terendah: {ranked}. Semua metode mencapai dana
        yang sama di umur pensiun; yang berbeda adalah kapan iurannya dibayar.
      </>
    ),
    tableTitle: "Tabel rinci per umur",
    tableDesc: (p: { e: number; last: number; x: number }) =>
      `Nilai aktuaria dari umur masuk (${p.e}) sampai ${p.last}. Baris umur valuasi (${p.x}) ditandai.`,
    age: "Umur",
  },
  formula: {
    assumptions: (T: TexFn, p: { i: string; s: string; sex: string; e: number; x: number; r: number }) => (
      <>
        Asumsi: suku bunga {T("i")} = {p.i}, kenaikan gaji {T("s")} = {p.s}, TMI 2023 {p.sex.toLowerCase()}, umur
        masuk {T("e")} = {p.e}, umur valuasi {T("x")} = {p.x}, umur pensiun {T("r")} = {p.r}. Manfaat dibayar bulanan
        di awal bulan seumur hidup.
      </>
    ),
    result: "Hasil",
    benefitTitle: "Manfaat pensiun per tahun",
    targetNote: "Target manfaat dipakai langsung: 12 kali target per bulan.",
    salaryCaption: "Gaji proyeksi setahun sebelum pensiun, dari gaji tahunan saat ini",
    benefitCaption: "Manfaat pensiun per tahun",
    monthlyCaption: "Dibayar per bulan",
    lumpTitle: (r: number) => `Nilai sekaligus di umur ${r}`,
    lumpNote: "Anuitas seumur hidup yang dibayar bulanan di awal bulan, dengan pendekatan Woolhouse.",
    pvfbTitle: (x: number) => `Nilai sekarang manfaat pensiun di umur ${x}`,
    ncTitle: (x: number) => `Iuran normal di umur ${x}`,
    eanNote: "Satu iuran tetap dari umur masuk sampai pensiun yang membiayai PVFB di umur masuk.",
    aanNote:
      "Di umur valuasi, kewajiban diambil dari manfaat yang sudah terkumpul (sama dengan PUC). Sisa PVFB dibagi rata sebagai iuran tetap sampai pensiun.",
    alTitle: (x: number) => `Kewajiban aktuaria di umur ${x}`,
  },
  commutation: {
    title: "Tabel komutasi",
    desc: (p: { sex: string; rate: string }) =>
      `TMI 2023 ${p.sex.toLowerCase()}, suku bunga ${p.rate}. Umur masuk, valuasi dan pensiun ditandai.`,
    legendTitle: "Keterangan kolom",
    legendDesc: (T: TexFn) => (
      <>
        {T("q_x")} tetap dari TMI 2023. Kolom lain dihitung ulang setiap kali suku bunga berubah, karena faktor
        diskonto {T("v")} ikut berubah.
      </>
    ),
    columns: {
      qx: {
        name: "Peluang meninggal",
        desc: (T: TexFn) => <>Peluang orang berumur {T("x")} meninggal dalam setahun (data TMI 2023).</>,
      },
      px: {
        name: "Peluang hidup",
        desc: (T: TexFn) => (
          <>
            Peluang orang berumur {T("x")} hidup sampai {T("x + 1")}.
          </>
        ),
      },
      lx: {
        name: "Jumlah orang hidup",
        desc: (T: TexFn) => <>Dari kohort awal {T("l_0 = 100.000")}, dihitung berantai.</>,
      },
      Dx: {
        name: "Komutasi diskonto",
        desc: (T: TexFn) => (
          <>
            {T("l_x")} yang didiskon dengan {T("v = 1/(1 + i)")}.
          </>
        ),
      },
      Nx: {
        name: "Akumulasi komutasi",
        desc: (T: TexFn) => (
          <>
            Jumlah {T("D")} dari umur {T("x")} sampai akhir tabel {T("\\omega")}; dipakai untuk anuitas.
          </>
        ),
      },
    },
  },
};

export type Dict = typeof id;
