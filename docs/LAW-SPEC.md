# LAW-SPEC: UAE ILOE Unemployment Insurance (Cat A/B Premiums & 60% Benefit Cap) (`ae-iloe-salary`)

## 1. Metadata & Effective Window
- **App Slug**: `ae-iloe-salary`
- **Jurisdiction**: United Arab Emirates (AE — MOHRE / ILOE Pool)
- **Statute / Scheme**: Federal Decree-Law No. 13 of 2022 (ILOE) — Category A (Basic <= AED 16,000: AED 5/mo + 5% VAT, Cap AED 10,000/mo) & Category B (Basic > AED 16,000: AED 10/mo + 5% VAT, Cap AED 20,000/mo); 60% Basic Salary Benefit for Max 3 Months (Requires >= 12m Subscription & Involuntary Loss)
- **Active Law Window**: `2023-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: AED; rounded half-up to 2 decimal places (`r2`, integer fils `1 AED = 100 fils`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Involuntary Loss of Employment Pool (ILOE.ae) | Subscription Categories A & B (AED 5 / AED 10 + 5% VAT), 60% Benefit, AED 10,000 / AED 20,000 Caps & 3-Month Max Duration | https://www.iloe.ae/ |
| S2 | Ministry of Human Resources & Emiratisation (MOHRE) | Unemployment Insurance Scheme (Federal Decree-Law No. 13 of 2022 — 12-Month Qualifying Subscription & Involuntary Loss Rule) | https://www.mohre.gov.ae/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyBasicSalaryAed` | money (AED) | `0.00..500000.00` | `15000.00` | Average monthly **basic** salary over last 6 months (allowances excluded), ungrouped, <=2 decimal places. |
| `monthlyAllowancesAed` | money (AED) | `0.00..500000.00` | `5000.00` | Housing, transport & other monthly allowances (excluded from ILOE tier & benefit; included in gross take-home). |
| `subscribedMonths` | integer | `0..120` | `12` | Continuous months subscribed to ILOE (`>= 12` required to qualify for claim). |
| `involuntaryTermination` | enum | `true` \| `false` | `true` | `true` = involuntary job loss; `false` = resignation or disciplinary dismissal -> `AED 0` benefit. |
| `includeVat` | enum | `true` \| `false` | `true` | `true` (default) adds 5% UAE VAT (`AED 5.25/mo` = `AED 63.00/yr` Cat A; `AED 10.50/mo` = `AED 126.00/yr` Cat B). |
| `claimMonths` | integer | `1..3` | `3` | Consecutive months claimed (statutory cap is 3 months per claim). |

### 3.2 Core Statutory Constants (2026 ILOE, S1, S2)
1. **Category A (`monthlyBasicSalaryAed <= AED 16,000.00`)**:
   - Monthly premium: **`AED 5.00`** excl. VAT (**`AED 5.25`** incl. 5% VAT; **`AED 63.00/yr`** incl. VAT).
   - Monthly benefit cap: **`AED 10,000.00`**.
2. **Category B (`monthlyBasicSalaryAed > AED 16,000.00`)**:
   - Monthly premium: **`AED 10.00`** excl. VAT (**`AED 10.50`** incl. 5% VAT; **`AED 126.00/yr`** incl. VAT).
   - Monthly benefit cap: **`AED 20,000.00`**.
3. **Benefit Formula**: `min(roundHalfUp(0.60 × monthlyBasicSalaryAed), cap)` per month for up to **`3 consecutive months`** (only if `subscribedMonths >= 12` AND `involuntaryTermination == true`; otherwise `AED 0.00`).
4. **UAE 0% Personal Income Tax**: `uaeMonthlyNetAfterIloeAed = max(0, monthlyBasicSalaryAed + monthlyAllowancesAed - monthlyPremiumAed)`.

### 3.3 Exact Calculation Algorithm
```text
isCategoryB = (monthlyBasicSalaryAed > 16000.00)
categoryCode = isCategoryB ? 2 : 1
monthlyPremiumExclVatAed = isCategoryB ? 10.00 : 5.00
monthlyVatAed = includeVat ? round2(monthlyPremiumExclVatAed * 0.05) : 0.00
monthlyPremiumAed = monthlyPremiumExclVatAed + monthlyVatAed
annualPremiumExclVatAed = monthlyPremiumExclVatAed * 12
annualVatAed = monthlyVatAed * 12
annualPremiumAed = monthlyPremiumAed * 12
monthlyBenefitCapAed = isCategoryB ? 20000.00 : 10000.00
isEligible = (subscribedMonths >= 12) and (involuntaryTermination == true)
rawSixtyPctBasicAed = round2(monthlyBasicSalaryAed * 0.60)
monthlyBenefitAed = isEligible ? min(rawSixtyPctBasicAed, monthlyBenefitCapAed) : 0.00
isBenefitCapped = isEligible and (rawSixtyPctBasicAed > monthlyBenefitCapAed)
claimTotalBenefitAed = monthlyBenefitAed * claimMonths
max3MonthTotalAed = monthlyBenefitAed * 3
monthlyGrossPackageAed = monthlyBasicSalaryAed + monthlyAllowancesAed
uaeMonthlyNetAfterIloeAed = max(0, monthlyGrossPackageAed - monthlyPremiumAed)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Cat A, AED 10,000 basic, 12m subscribed, VAT incl. -> AED 63.00/yr, benefit AED 6,000.00/mo, 3m total AED 18,000.00)**: `monthlyBasicSalaryAed=10000.00, subscribedMonths=12, involuntaryTermination=true, includeVat=true -> categoryCode=1 (A), annualPremiumAed=63.00, monthlyBenefitAed=6000.00, max3MonthTotalAed=18000.00` (S1).
2. **Case 2 (Cat A exact boundary AED 16,000.00 basic -> Cat A, AED 63.00/yr incl. VAT, 60% = AED 9,600.00/mo <= AED 10,000.00 cap)**: `monthlyBasicSalaryAed=16000.00, subscribedMonths=12, involuntaryTermination=true, includeVat=true -> categoryCode=1 (A), annualPremiumAed=63.00, monthlyBenefitAed=9600.00, max3MonthTotalAed=28800.00` (S1).
3. **Case 3 (Cat B, AED 25,000.00 basic -> Cat B, AED 126.00/yr incl. VAT, 60% = AED 15,000.00/mo <= AED 20,000.00 cap)**: `monthlyBasicSalaryAed=25000.00, subscribedMonths=12, involuntaryTermination=true, includeVat=true -> categoryCode=2 (B), annualPremiumAed=126.00, monthlyBenefitAed=15000.00, max3MonthTotalAed=45000.00` (S1).
4. **Case 4 (Cat B capped: AED 40,000.00 basic -> 60% = AED 24,000.00 capped at AED 20,000.00/mo, 3m total AED 60,000.00)**: `monthlyBasicSalaryAed=40000.00, subscribedMonths=12, involuntaryTermination=true, includeVat=true -> categoryCode=2 (B), isBenefitCapped=true, monthlyBenefitAed=20000.00, max3MonthTotalAed=60000.00` (S1).
5. **Case 5 (Ineligible: < 12m subscribed OR resignation -> AED 0.00 benefit)**: `monthlyBasicSalaryAed=20000.00, subscribedMonths=11, involuntaryTermination=true -> isEligible=false, monthlyBenefitAed=0.00, max3MonthTotalAed=0.00` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified UAE ILOE (Cat A <=16k AED 5/mo cap 10k; Cat B >16k AED 10/mo cap 20k; 60% max 3m after 12m subscription) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B1 AE | `implementation-bug` | MISMATCH (HIGH): calc.js defaults iloeIncludeVat=false (Cases 1/3) and omits >=12m subscription / involuntary termination checks (Case 5 returns 12,000 instead of 0). | S1, S2 |
| 2026-12-31 | T1-URGENT Remediation (v1.2) | `verified-enacted-in-force` | Fixed both HIGH bugs (default includeVat=true -> AED 63/126 incl. 5% VAT; enforced subscribedMonths>=12 and involuntaryTermination==true eligibility cliff) and upgraded to single-source-of-truth calculator-kit v1.2 with 34 hand-calculated Oracles. | S1, S2 |
