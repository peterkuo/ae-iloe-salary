# UAE Salary Split & ILOE

Offline-first calculator for **United Arab Emirates (AE)** private-sector salary breakdowns, **ILOE mandatory unemployment insurance**, **End-of-Service (EOS) gratuity**, and **0% Personal Income Tax (PIT)** take-home comparison.

## Features
- **Salary Package Split (`% Split` & `Exact AED`)**: Breaks monthly gross pay into **Basic**, **Housing**, and **Transport / Other** using exact integer *fils* (`1 AED = 100 fils`) conservation.
- **ILOE Mandatory Insurance (Decree-Law No. 13 of 2022)**: Automatically classifies **Category A** (`Basic ≤ AED 16,000` → AED 5/mo) vs **Category B** (`Basic > AED 16,000` → AED 10/mo), optional 5% UAE VAT, and estimated 60% Basic benefit caps (AED 10k / AED 20k per month for up to 3 months).
- **End-of-Service (EOS) Gratuity (Decree-Law No. 33 of 2021, Art. 51)**: Calculates Basic-only gratuity (`21 days/yr` for years 1–5, `30 days/yr` beyond 5 years, 30-day month basis, 24-month Basic cap) with `Date.UTC` exact start/end dates and unpaid leave deduction.
- **Basic % Impact Comparison & 0% PIT**: Side-by-side table comparing `40% / 50% / 60% / 70%` Basic ratios on EOS gratuity & ILOE tier, plus annual tax savings vs. a configurable benchmark PIT rate.
- **Bilingual (`en` / `ar` RTL) & Offline Ready**: Instant RTL Arabic layout, A4 print sheet (`@media print`), single-file `offline.html` download, zero external CDNs, 100% local calculation.

## Links
- Live Web App (after publication): `https://peterkuo.github.io/ae-iloe-salary/`
- Source Repository: `https://github.com/peterkuo/ae-iloe-salary`
- More Apps by TaiOne: [TaiOne Web Apps Directory](https://peterkuo.github.io/webApps/)

## Local Verification
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs ae-iloe-salary --strict
node ../webapp-kit/tools/stability-smoke.mjs ae-iloe-salary
```

## License
[MIT License](./LICENSE) · Built by TaiOne.
