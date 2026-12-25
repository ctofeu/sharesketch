# ShareSketch V2 — Germany Ruleset Specification (`de_v1`)

> Status: Draft planning specification (Step 4). No runtime implementation yet; implementation follows in Step 5 after user review.
> Non-binding disclaimer: **Szenario-Entwurf (unverbindlich) — kein Rechtsrat, keine behördliche oder gerichtliche Berechnung.**

## 1. Identification & Scope
- `modelId`: `'de_v1'`
- `supportedCountries`: `['DE']`
- `defaultCurrency`: `'EUR'`
- `originalTerm`: `Kindesunterhalt / Düsseldorfer Tabelle` (BGB §§ 1601 ff., BGH case law)
- Local-only `region`: e.g., `DE-BY`, `DE-NW`, `DE-BE` (informational OLG-Leitlinien hint only; **never** exported in `#s=`, QR, or share JSON).

## 2. Age Tiers (`Altersstufen`) & Fallback Mapping

| DE Age Tier | Age Range |
| --- | --- |
| Tier 1 | `0–5` years |
| Tier 2 | `6–11` years |
| Tier 3 | `12–17` years |
| Tier 4 | `18+` years (adult children) |

### 2.1 Fallback Mapping from V1 `ageBracket`
| V1 `ageBracket` | Mapped DE Tier | Warning |
| --- | --- | --- |
| `'0-2'` | Tier 1 (`0–5`) | — |
| `'3-9'` | Tier 2 (`6–11`) | `age_bracket_coarse_mapping` (covers 3–5 & 6–9) |
| `'10-18'` | Tier 3 (`12–17`) | `age_bracket_coarse_mapping` (covers 10–11, 12–17 & 18) |
| `'19+'` | Tier 4 (`18+`) | — |
| *unset* | Tier 2 (`6–11`) | `age_bracket_coarse_mapping` |

### 2.2 Mid-Year Transitions (`child.birth`)
When `child.birth` includes a month `m > 1` and crosses an age boundary (6th, 12th, or 18th birthday) during `payload.year`, weight the monthly table amounts by `((m - 1) / 12)` and `((13 - m) / 12)` and emit `age_tier_mid_year_transition` (`severity: 'info'`).

## 3. Versioned Reference Table: Düsseldorfer Tabelle 2026 (EUR / Month)

> Note: `2025` table values will also be stored in `src/domain/rulesets/tables/deTables.ts` during Step 5. Years outside available tables fall back to the nearest available year with `table_year_fallback`.

- **Kindergeld 2026:** **259 € / month** (`3,108 € / year`).
  - Minor children: **½ Kindergeld = 129.50 € / month** deducted (§ 1612b BGB).
  - Adult children (`18+`): **full Kindergeld = 259.00 € / month** deducted.
- **Selbstbehalt 2026 (minor children, `notwendiger Selbstbehalt`):**
  - `employed`: **1,450 € / month** (`17,400 € / year`)
  - `not_employed`: **1,200 € / month** (`14,400 € / year`)
- **Angemessener Selbstbehalt 2026 (adult children / Wechselmodell split basis):** **1,750 € / month** (`21,000 € / year`).

| Group | Net Monthly Income | 0–5 yrs | 6–11 yrs | 12–17 yrs | 18+ yrs | Bedarfskontrollbetrag |
| :---: | --- | :---: | :---: | :---: | :---: | :---: |
| 1 | up to 2,100 € | 486 € | 558 € | 653 € | 698 € | 1,200 / 1,450 € |
| 2 | 2,101 – 2,500 € | 511 € | 586 € | 686 € | 733 € | 1,750 € |
| 3 | 2,501 – 2,900 € | 535 € | 614 € | 719 € | 768 € | 1,850 € |
| 4 | 2,901 – 3,300 € | 559 € | 642 € | 751 € | 803 € | 1,950 € |
| 5 | 3,301 – 3,700 € | 584 € | 670 € | 784 € | 838 € | 2,050 € |
| 6 | 3,701 – 4,100 € | 623 € | 715 € | 836 € | 894 € | 2,150 € |
| 7 | 4,101 – 4,500 € | 661 € | 759 € | 889 € | 950 € | 2,250 € |
| 8 | 4,501 – 4,900 € | 700 € | 804 € | 941 € | 1,006 € | 2,350 € |
| 9 | 4,901 – 5,300 € | 739 € | 849 € | 993 € | 1,061 € | 2,450 € |
| 10 | 5,301 – 5,700 € | 778 € | 893 € | 1,045 € | 1,117 € | 2,550 € |
| 11 | 5,701 – 6,400 € | 817 € | 938 € | 1,098 € | 1,173 € | 2,850 € |
| 12 | 6,401 – 7,200 € | 856 € | 983 € | 1,150 € | 1,229 € | 3,250 € |
| 13 | 7,201 – 8,200 € | 895 € | 1,027 € | 1,202 € | 1,285 € | 3,750 € |
| 14 | 8,201 – 9,700 € | 934 € | 1,072 € | 1,254 € | 1,341 € | 4,350 € |
| 15 | 9,701 – 11,200 € | 972 € | 1,116 € | 1,306 € | 1,396 € | 5,050 € |

*(Income `> 11,200 € / month`: cap at Group 15 and emit `de_above_table_cap` warning noting case-by-case assessment.)*

## 4. Income-Group Adjustments (`Höher-/Herabstufung` & `Bedarfskontrollbetrag`)
The table is calibrated for **2 entitled persons** (`Berechtigte`):
- Count `n` = number of children where parent `p` participates + `otherChildObligations` (+1 if dependent spouse claim active).
- If `n === 1`: step **+1 group** (`Höherstufung`).
- If `n >= 3`: step **-(n - 2) groups** (`Herabstufung`, floored at Group 1).
- **Bedarfskontrollbetrag guard:** If remaining monthly net after all calculated cash amounts (`Zahlbeträge`) falls below the selected group's `Bedarfskontrollbetrag`, step down group-by-group until satisfied (or Group 1 is reached).

## 5. Calculation Regimes

### 5.1 Residenzmodell (`otherParentCare < 40 %`)
1. Lookup paying parent's adjusted income group.
2. `Zahlbetrag (mo) = Tabellenbetrag - (Kindergeld / 2)` (assuming caring parent receives `Kindergeld`).
3. If `benefitRecipient` is the paying parent instead, add/adjust `Kindergeld` accordingly in trace/transfer.
4. Annual transfer = `max(0, Zahlbetrag * 12)`.

### 5.2 Wechselmodell (`40 % <= careShare <= 60 %`, BGH XII ZB 599/13)
1. Lookup table demand from **combined** monthly net income (`netA + netB`).
2. Add optional `childcareCostAnnual / 12` (`Mehrbedarf`).
3. Subtract `ownIncomeAnnual / 12` (if any).
4. Compute each parent's liability share proportional to `max(0, net_p - angemessenerSelbstbehalt)` (1,750 €). If both are `0`, fall back to `50 / 50` with a warning.
5. Offset by each parent's care share (default half of `Tabellenbedarf` for care at 50/50) and settle `Kindergeld` (`benefitRecipient` keeps half via care share, transfers the other half or adjusts net cash flow).

### 5.3 Adult Children / `direct_to_child` (`18+`)
1. Lookup table demand from **combined** monthly net income (`netA + netB`), Tier 4 (`18+`).
2. Subtract **full `Kindergeld`** (`259 € / mo`) and child's `ownIncomeAnnual / 12`.
3. Split remaining demand proportionally to `max(0, net_p - angemessenerSelbstbehalt)`.
4. Emit separate direct transfers `parent_a → child_k` and `parent_b → child_k` (never netted with spousal support).

## 6. `Mangelfall` Protection (`Selbstbehalt`)
- Compute `available = max(0, netAnnual_p - selbstbehaltAnnual_p)` (uses `employmentStatus`; default `'employed'`).
- If `sum(childCashClaims_p) > available`:
  - Compute `scalingFactor = available / sum(childCashClaims_p)`.
  - Scale all equal-rank minor children proportionally.
  - Record entry in `result.shortfalls` and emit `de_mangelfall_scaling` (`severity: 'warning'`, `originalTerm: 'Mangelfall / Selbstbehalt'`).

## 7. Optional DE Spousal Support Sketch (`Ehegattenunterhalt`)
- Uses post-child-deduction bases (`postChildBase`):
  - `Erwerbstätigenbonus` sketch: **45 %** of `(higherBase - lowerBase)` (equivalent to classic `10%` bonus + `50%` split = `45%` / `9/20`), or user-selected manual mode.
  - Respects `Ehegatten-Selbstbehalt` (informational warning if payer drops below threshold).
  - Strictly separated from `direct_to_child` transfers.

## 8. Patchwork & 3+ Co-Parenting
- **Patchwork (2 parents per child):** Fully supported. Each parent's `Berechtigte` count and `Mangelfall` scaling aggregate across all children where that parent participates.
- **3+ Co-Parenting (`parentIds.length >= 3`):** Emits `multi_parent_national_fallback` warning and falls back to proportional multi-parent settlement for that child.

## 9. Reference Test Cases (Target: 2026)

| # | Scenario | Inputs | Expected Result (Monthly / Annual) |
| --- | --- | --- | --- |
| 1 | **Residenzmodell, 1 child (age 8), +1 Höherstufung** | `A`: 36,000 €/yr (3,000 €/mo, Gr. 4 → +1 = Gr. 5), `B`: care 100 % receives Kindergeld | Gr. 5 Tier 2 = 670 € − 129.50 € = **540.50 € / mo** (**6,486 € / yr**). Bedarfskontrollbetrag 2,050 € check passes (`3,000 - 540.50 = 2,459.50 ≥ 2,050`). |
| 2 | **2 children (ages 4 & 13), standard Gr. 4** | `A`: 37,200 €/yr (3,100 €/mo, Gr. 4), `B`: care 100 % | Child 1: 559 − 129.50 = 429.50 €. Child 2: 751 − 129.50 = 621.50 €. Total: **1,051 € / mo** (**12,612 € / yr**). |
| 3 | **Wechselmodell 50 / 50 (age 10)** | `A`: 48,000 €/yr (4,000 €/mo), `B`: 30,000 €/yr (2,500 €/mo), combined 6,500 € (Gr. 12) | Demand Gr. 12 Tier 2 = 983 € (+0 Mehrbedarf). Excess over 1,750 €: A=2,250 (75 %), B=750 (25 %). B receives Kindergeld (259 €). Net cash `A → B` reflects 75 % share minus 50 % care & Kindergeld adjustment. |
| 4 | **Adult child 18+ `direct_to_child`** | `A`: 42,000 €/yr (3,500 €/mo), `B`: 30,000 €/yr (2,500 €/mo), combined 6,000 € (Gr. 11) | Demand Tier 4 = 1,173 € − 259 € Kindergeld = 914 €/mo. Excess over 1,750 €: A=1,750 (70 %), B=750 (30 %). `A → child_1`: **639.80 €/mo**; `B → child_1`: **274.20 €/mo**. |
| 5 | **Mangelfall (employed, 2 children)** | `A`: 22,800 €/yr (1,900 €/mo, Gr. 1, Selbstbehalt 1,450 €), `child_1` (4 yrs), `child_2` (8 yrs) | Uncapped: (486−129.50) + (558−129.50) = 785 €/mo. Available: `1,900 − 1,450 = 450 €/mo`. `scalingFactor = 450 / 785 ≈ 0.5732`. `shortfalls` populated + `de_mangelfall_scaling` warning. |
