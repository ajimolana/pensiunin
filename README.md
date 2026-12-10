<p align="center">
  <img src="public/logo.png" width="160" alt="Ikon Pensiunin">
</p>

<h1 align="center">Pensiunin</h1>

<p align="center">Cek apakah pensiunmu nanti cukup, dan apa yang perlu disiapkan.</p>

<p align="center">
  <img src=".github/screenshot.jpg" width="100%" alt="Halaman hasil Pensiunin: perkiraan pensiun per bulan, yang perlu disiapkan, dan apakah sudah cukup">
</p>

Jawab beberapa pertanyaan singkat, lalu Pensiunin menunjukkan:

- perkiraan pensiun per bulan, dalam nilai uang hari ini;
- iuran atau setoran yang perlu disiapkan;
- apakah hasilnya sudah cukup, dan cara menutup kekurangannya.

Tersedia dalam Bahasa Indonesia dan Inggris, dengan mode terang dan gelap.

## Dasar perhitungan

Simulasi aktuaria dana pensiun manfaat pasti untuk satu peserta, membandingkan metode Entry Age Normal (EAN), Attained Age Normal (AAN) dan Projected Unit Credit (PUC) dengan Tabel Mortalita Indonesia (TMI) 2023.

Penerus [danapensiun](https://github.com/ajimolana/danapensiun), dibangun ulang sebagai web app React.

## Menjalankan secara lokal

Membutuhkan Node.js 20 atau lebih baru.

```bash
npm install
npm run dev
```

## Test

```bash
npm test
```

Engine aktuaria di `src/engine` diuji terhadap output engine danapensiun yang sudah divalidasi untuk skripsi. Fixture-nya dibuat ulang dengan `python -I scripts/gen_fixtures.py ../danapensiun/main.py src/engine/__fixtures__/danapensiun.json`.
