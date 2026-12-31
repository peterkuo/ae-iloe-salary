# LAW-SPEC: UAE ILOE Unemployment Insurance (Cat A/B Premiums & 60% Benefit Cap) (`ae-iloe-salary`)

## 1. Metadata & Effective Window
- **App Slug**: `ae-iloe-salary`
- **Jurisdiction**: United Arab Emirates (AE — MOHRE / ILOE Pool)
- **Statute / Scheme**: Federal Decree-Law No. 13 of 2022 (ILOE) — Category A (Basic <= AED 16,000: AED 5/mo + 5% VAT, Cap AED 10,000/mo) & Category B (Basic > AED 16,000: AED 10/mo + 5% VAT, Cap AED 20,000/mo); 60% Basic Salary Benefit for Max 3 Months (Requires >= 12m Subscription)
- **Active Law Window**: `2023-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: AED; rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Involuntary Loss of Employment Pool (ILOE.ae) | Subscription Categories A & B (AED 5 / AED 10 + 5% VAT), 60% Benefit, AED 10,000 / AED 20,000 Caps & 3-Month Max Duration | https://www.iloe.ae/ |
| S2 | Ministry of Human Resources & Emiratisation (MOHRE) | Unemployment Insurance Scheme (Federal Decree-Law No. 13 of 2022 — 12-Month Qualifying Subscription & Involuntary Loss Rule) | https://www.mohre.gov.ae/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyBasicSalaryAed` | number | `> 0` | `15000` | Average monthly **basic** salary over last 6 months (allowances excluded). |
| `subscribedMonths` | integer | `>= 0` | `12` | Continuous months subscribed (`>= 12` required to claim). |
| `involuntaryTermination` | boolean | `true` \| `false` | `true` | Resignation or disciplinary dismissal -> `AED 0` ineligible. |

### 3.2 Core Statutory Constants (2026 ILOE, S1, S2)
1. **Category A (`monthlyBasicSalaryAed <= AED 16,000`)**:
   - Monthly premium: **`AED 5.00`** (`AED 5.25` incl. 5% VAT; `AED 63.00/yr` incl. VAT).
   - Monthly benefit cap: **`AED 10,000`**.
2. **Category B (`monthlyBasicSalaryAed > AED 16,000`)**:
   - Monthly premium: **`AED 10.00`** (`AED 10.50` incl. 5% VAT; `AED 126.00/yr` incl. VAT).
   - Monthly benefit cap: **`AED 20,000`**.
3. **Benefit Formula**: `min(0.60 × monthlyBasicSalaryAed, cap)` for up to **`3 consecutive months`** (if `subscribedMonths >= 12` AND `involuntaryTermination == true`).

### 3.3 Exact Calculation Algorithm
```text
category = (monthlyBasicSalaryAed <= 16000) ? 'A' : 'B'
monthlyPremiumExclVat = (category == 'A') ? 5 : 10
annualPremiumInclVat = round2(monthlyPremiumExclVat * 12 * 1.05)
monthlyCap = (category == 'A') ? 10000 : 20000
eligible = (subscribedMonths >= 12) and involuntaryTermination
monthlyBenefitAed = eligible ? round2(min(monthlyBasicSalaryAed * 0.60, monthlyCap)) : 0
max3MonthTotalAed = round2(monthlyBenefitAed * 3)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Cat A, AED 10,000 basic, 12m subscribed -> AED 63/yr incl. VAT, benefit AED 6,000/mo, 3m total AED 18,000)**: `monthlyBasicSalaryAed=10000, subscribedMonths=12, involuntaryTermination=true, category=A, annualPremiumInclVat=63, monthlyBenefitAed=6000, max3MonthTotalAed=18000` (S1).
2. **Case 2 (Cat A exact boundary AED 16,000 basic -> Cat A, 60% = AED 9,600/mo <= AED 10,000 cap)**: `monthlyBasicSalaryAed=16000, category=A, monthlyBenefitAed=9600` (S1).
3. **Case 3 (Cat B, AED 25,000 basic -> Cat B, AED 126/yr incl. VAT, 60% = AED 15,000/mo <= AED 20,000 cap)**: `monthlyBasicSalaryAed=25000, category=B, annualPremiumInclVat=126, monthlyBenefitAed=15000` (S1).
4. **Case 4 (Cat B capped: AED 40,000 basic -> 60% = AED 24,000 capped at AED 20,000/mo, 3m total AED 60,000)**: `monthlyBasicSalaryAed=40000, category=B, monthlyBenefitAed=20000, max3MonthTotalAed=60000` (S1).
5. **Case 5 (Ineligible: resignation OR < 12m subscribed -> AED 0 benefit)**: `monthlyBasicSalaryAed=20000, subscribedMonths=11, involuntaryTermination=true, eligible=false, monthlyBenefitAed=0` (S2).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`MISMATCH`, `HIGH`): `calc.js` (`calculateIloe`) defaults `iloeIncludeVat=false` (returning `AED 60 / 120` vs `AED 63 / 126` incl. VAT in Cases 1 & 3), and Case 5 fails because `calculateIloe` omits `subscribedMonths >= 12` and `involuntaryTermination` eligibility checks, unconditionally returning `AED 12,000/mo` instead of `AED 0`.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified UAE ILOE (Cat A <=16k AED 5/mo cap 10k; Cat B >16k AED 10/mo cap 20k; 60% max 3m after 12m subscription) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B1 AE | `implementation-bug` | MISMATCH (HIGH): calc.js defaults iloeIncludeVat=false (Cases 1/3) and omits >=12m subscription / involuntary termination checks (Case 5 returns 12,000 instead of 0). | S1, S2 |
