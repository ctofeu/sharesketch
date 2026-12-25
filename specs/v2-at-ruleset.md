# ShareSketch V2 — Austria Ruleset Specification (`at_v1`)

> Status: Draft planning specification (Step 4). No runtime implementation yet; implementation follows in Step 5 after user review.
> Non-binding disclaimer: **Szenario-Entwurf (unverbindlich) — kein Rechtsrat, keine behördliche oder gerichtliche Berechnung.**

## 1. Identification & Scope
- `modelId`: `'at_v1'`
- `supportedCountries`: `['AT']`
- `defaultCurrency`: `'EUR'`
- `originalTerm`: `Kindesunterhalt / Naturalunterhalt / Prozentmethode` (ABGB §§ 231 ff., OGH case law)
- Local-only `region`: `AT-1`..`AT-9` (informational only; **never** exported in `#s=`, QR, or share JSON). Austrian child-support percentages and `Regelbedarf` apply federally.
- Deprecation note: Existing `at_stub` stays registered as a compatibility alias delegating to `generic_v1`.

## 2. Age Tiers & Percentage Method (`Prozentmethode`)

| AT Age Tier | Base Percentage of Monthly Net Income |
| --- | :---: |
| `0–5` (up to 6th birthday) | **16 %** |
| `6–9` (6th to 10th birthday) | **18 %** |
| `10–14` (10th to 15th birthday) | **20 %** |
| `15+` (from 15th birthday) | **22 %** |

### 2.1 Fallback Mapping from V1 `ageBracket`
| V1 `ageBracket` | Mapped AT Tier | Base % | Warning |
| --- | --- | :---: | --- |
| `'0-2'` | `0–5` | 16 % | — |
| `'3-9'` | `6–9` | 18 % | `age_bracket_coarse_mapping` (covers 3–5 at 16 % & 6–9 at 18 %) |
| `'10-18'` | `10–14` | 20 % | `age_bracket_coarse_mapping` (covers 10–14 at 20 % & 15–18 at 22 %) |
| `'19+'` | `15+` | 22 % | — |
| *unset* | `10–14` | 20 % | `age_bracket_coarse_mapping` |

### 2.2 Mid-Year Transitions (`child.birth`)
When `child.birth` includes a month `m > 1` and crosses an AT tier boundary in `payload.year` (6th, 10th, or 15th birthday), compute month-weighted annual amounts:
- `monthsBefore = m - 1`, `monthsAfter = 13 - m`
- `effectiveAnnual = (monthsBefore / 12) * annualTierBefore + (monthsAfter / 12) * annualTierAfter`
- Emit `age_tier_mid_year_transition` (`severity: 'info'`).

## 3. Competing-Obligation Deductions (`Konkurrenzabzüge`)
For each paying parent `p`:
- **Additional children `< 10` years:** `-1 %` per child
- **Additional children `>= 10` years:** `-2 %` per child
- **Dependent spouse (when `spousal.enabled === true`):**
  - `-3 %` if spouse has no/minimal own income (`netAnnual === 0`)
  - `-1 %` to `-2 %` (linear/stepped sketch based on income ratio, default `-2 %` when spouse earns `< 50 %` of payer)
  - `-0 %` when spouse is self-supporting
- **Patchwork:** Automatic count from all other children in the scenario where `p` participates (`child.parentIds.includes(p)`), plus optional `p.otherChildObligations` (default counted as `-1 %` if unspecified age or documented explicitly).
- **Floor:** Effective percentage is clamped to `>= 0 %`.

## 4. Versioned Reference Table: `Regelbedarf` (EUR / Month)

| Age Tier | 2025 | 2026 |
| --- | :---: | :---: |
| `0–5` years | 350 € | **360 €** |
| `6–9` years | 440 € | **460 €** |
| `10–14` years | 540 € | **560 €** |
| `15–19` years | 670 € | **700 €** |
| `20+` years | 770 € | **800 €** |

*(Annual `Regelbedarf = monthly * 12`. If `payload.year` is outside `{2025, 2026}`, fall back to nearest available year and emit `table_year_fallback`.)*

### 4.1 `Luxusgrenze` (Playboy-Grenze)
- Children `< 10` years: **`2.0 × Regelbedarf`**
- Children `>= 10` years: **`2.5 × Regelbedarf`**
- When a parent's calculated obligation exceeds `Luxusgrenze`, cap the obligation at `Luxusgrenze` and emit `at_luxusgrenze_cap` (`severity: 'info'`, `originalTerm: 'Luxusgrenze (Playboy-Grenze)'`).

### 4.2 `Belastungsgrenze` / `Existenzminimum`
- Informational floor guard: check remaining monthly income after total AT child-support obligations against the statutory minimum threshold note (configurable baseline in table; emit `at_existenzminimum_warning` if net remaining falls below the sketch floor).

## 5. Care-Share Regimes
1. **Residenzmodell (`otherParentCare <= 15 %`):**
   - Non-resident parent pays full effective percentage (subject to `Luxusgrenze`).
   - Resident parent fulfills maintenance in kind (`Naturalunterhalt`).
2. **Extended Contact (`15 % < otherParentCare < 40 %`):**
   - Apply OGH-oriented contact reduction sketch (~`10 %` reduction per full extra day per week beyond standard every-other-weekend, capped smoothly up to the Wechselmodell boundary) and emit `at_extended_contact_sketch` (`severity: 'info'`).
3. **Betreuungsrechtliches Unterhaltsmodell / Wechselmodell (`40 % <= careShare <= 60 %`):**
   - Compute both parents' effective child-support contributions (`contribA`, `contribB`).
   - Weight each parent's expected share by their care share (proportional OGH offset, matching ShareSketch's `deltaA = contribA - (contribA + contribB) * careShareA` structure, using AT effective percentages and `Luxusgrenze` caps).
   - Emit `at_wechselmodell_info` (`severity: 'info'`, `originalTerm: 'Betreuungsrechtliches Unterhaltsmodell'`).

## 6. Transfers & Child Own Income
- **`Familienbeihilfe` & `Kinderabsetzbetrag`:** Per settled OGH case law, **no** deduction from ongoing cash child support (`Barunterhalt`). Shown purely as an informational note when `benefitRecipient` is set.
- **`Familienbonus Plus` (§ 33 Abs. 3a EStG):** Per settled OGH case law, strictly **maintenance-neutral** (does not increase or reduce child support). Surfaced as an informational warning & trace entry (`at_familienbonus_plus_info`): up to **2,000.16 € / yr** (`< 18`) or **700.08 € / yr** (`18+`), default 50/50 split between parents via form `L 1k` when the statutory `Unterhaltsabsetzbetrag` applies.
- **`Unterhaltsabsetzbetrag` (2025/2026):** Informational tax-credit hint only (**38 € / mo** 1st child, **56 € / mo** 2nd child, **75 € / mo** 3rd+ child); does not reduce cash transfer directly.
- **`ownIncomeAnnual` (e.g., Lehrlingseinkommen / Selbsterhaltungsfähigkeit):** Optional reduction applied against the child's need; emit `at_own_income_applied` (`severity: 'info'`).
- **`direct_to_child`:** Supported for adult children / own household (`19+` or `20+`); both parents pay their capped AT obligation directly to `child_k` (never netted with spousal support).

## 7. Optional AT Spousal Support Sketch (`Ehegattenunterhalt`)
- Uses post-child-deduction income bases (`postChildBase`):
  - Single-earner sketch (`lowerIncome === 0`): **`33 %`** of higher earner's post-child base.
  - Dual-earner sketch (`lowerIncome > 0`): **`40 %`** of `(higher + lower)` minus `lower` (classic 40 %-Method).
- Strictly separated from `direct_to_child` transfers. Clearly marked as non-binding sketch (fault/divorce basis not modeled).

## 8. Patchwork & 3+ Co-Parenting
- **Patchwork (2 parents per child):** Fully supported. Each parent's competing-obligation deductions count all children they participate in (+ `otherChildObligations`).
- **3+ Co-Parenting (`parentIds.length >= 3`):** Emits `multi_parent_national_fallback` warning and falls back cleanly to proportional multi-parent settlement for that child.

## 9. Reference Test Cases (Target: 2026)

| # | Scenario | Inputs | Expected Output (Annual) |
| --- | --- | --- | --- |
| 1 | **Residenzmodell, 1 child (age 12)** | `A`: 48,000 € (care 0 %), `B`: 24,000 € (care 100 %), `child_1` `birth: '2014-01'` | `A` rate: 20 % → 9,600 € (`< 2.5 × 560 × 12 = 16,800 €`). `A → B`: **9,600 € / yr** (800 € / mo). |
| 2 | **2 children (ages 7 & 12), competing deductions** | `A`: 48,000 € (care 0 % both), `B`: 24,000 € (care 100 % both), `child_1` (7 yrs), `child_2` (12 yrs) | `child_1`: 18 % − 2 % (sibling ≥10) = 16 % → 7,680 €. `child_2`: 20 % − 1 % (sibling <10) = 19 % → 9,120 €. Total `A → B`: **16,800 € / yr**. |
| 3 | **Wechselmodell 50 / 50 (age 12)** | `A`: 60,000 € (care 50 %), `B`: 36,000 € (care 50 %), `child_1` (12 yrs, 20 %) | `A` contrib: 12,000 €, `B` contrib: 7,200 €, total: 19,200 €, expected 50 %: 9,600 €. `A → B`: **2,400 € / yr** (200 € / mo). |
| 4 | **Luxusgrenze cap (age 8)** | `A`: 120,000 € (care 0 %), `B`: 24,000 € (care 100 %), `child_1` (8 yrs, 18 %) | Raw: 21,600 €. Cap: `2.0 × 460 × 12 = 11,040 €`. `A → B`: **11,040 € / yr** + `at_luxusgrenze_cap`. |
| 5 | **Patchwork (3 parents, 2 children)** | `A`: 48,000 €, `B`: 24,000 € (`child_1` 12 yrs, care 0/100); `A` + `C` (`child_2` 7 yrs, care 0/100) | `child_1`: `A` 19 % → 9,120 € (`A → B`). `child_2`: `A` 16 % → 7,680 € (`A → C`). Pairwise separate, no cross-netting between `B` and `C`. |
