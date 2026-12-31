# HANDOFF — ae-iloe-salary

- **Status**: `RELEASED_V003` (T1-URGENT 2026 statutory remediation + `calculator-kit v1.2` upgrade pushed to `origin/main`)
- **Updated**: `2026-12-31`
- **Version**: `v003` (`version.js`)
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **Hard Gates**: All 8/8 gates PASS via `run-all-gates.mjs ae-iloe-salary` (`oracleCount: 34`, `r230Checks: 9`, `stability-lint: 0 errors / 0 warnings`, all CDP captures `validMetrics: true, overflow: false`)
- **Independent Jury 2.2 Audit**: **R1 PASS (`97 / 100`, `0 P0 / 0 P1 / 2 P2`)** — both minor P2 wording notes in `locales.js` (`ar.valIneligibleBoth` and `zh-TW.valIneligibleBoth`) polished prior to commit.

## T1-URGENT Statutory Remediation Summary (2026 UAE ILOE)
1. **5% UAE VAT Default (`includeVat = "true"`)**: Fixed legacy default (`iloeIncludeVat=false`) so Category A defaults to `AED 5.25/mo` (`AED 63.00/yr` incl. 5% VAT) and Category B defaults to `AED 10.50/mo` (`AED 126.00/yr` incl. 5% VAT), while retaining an explicit VAT-excluded option (`AED 60.00` / `AED 120.00`).
2. **12-Month Qualifying Subscription & Involuntary Termination Cliff**: Enforced `subscribedMonths >= 12` AND `involuntaryTermination == "true"` per Federal Decree-Law No. 13 of 2022; ineligible cases (`< 12` months or resignation/disciplinary dismissal) now strictly return `AED 0.00` monthly and 3-month benefit.
3. **Single-Source-of-Truth `calculator-kit v1.2` Upgrade**: Migrated to `tools/calculator-kit/descriptor.json` + auto-compiled `calc.js` + `tools/oracles/compact.json` (34 independent hand-calculated Oracles + `r230Probes`) on the locked `v1.1.0-shell` (`en`, `ar`, `zh-TW`).
