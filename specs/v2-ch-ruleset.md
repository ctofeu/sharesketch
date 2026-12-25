# ShareSketch V2 — Switzerland Ruleset Specification (`ch_v1`)

> Status: Draft planning specification (Step 4). No runtime implementation yet; implementation follows in Step 5 after user review.
> Non-binding disclaimer: **Szenario-Entwurf (unverbindlich) — kein Rechtsrat, keine behördliche oder gerichtliche Berechnung.**

## 1. Identification & Scope
- `modelId`: `'ch_v1'`
- `supportedCountries`: `['CH']`
- `defaultCurrency`: `'CHF'`
- `originalTerm`: `Kindesunterhalt (Bar- & Betreuungsunterhalt) / Zweistufige Methode` (Art. 276–285 ZGB, BGE 147 III 265)
- Local-only `region`: e.g., `CH-ZH`, `CH-GE`, `CH-VD` (used solely for cantonal `Familienzulagen` lookup/hint at runtime; **never** exported in `#s=`, QR, or share JSON).

## 2. Age & Schooling Tiers (`Schulstufenmodell`)

| Category | Tiers | Purpose |
| --- | --- | --- |
| **Grundbetrag (SchKG)** | `0–9` years / `10+` years | Monthly basic living allowance per child |
| **Familienzulagen (FamZG)** | `0–15` years (Kinderzulage) / `16–25` years (Ausbildungszulage) *(cantonal variations e.g. ZH `12–15`)* | Deducted from `Barbedarf` |
| **Schulstufenmodell** (info) | `0–4` (0 %), `5–11` (50 %), `12–15` (80 %), `16+` (100 %) | Expected employment quota of main caregiver (informational warning only) |

### 2.1 Fallback Mapping from V1 `ageBracket`
| V1 `ageBracket` | Grundbetrag Tier | FamZG Tier | Warning |
| --- | --- | --- | --- |
| `'0-2'` | `0–9` | Kinderzulage | — |
| `'3-9'` | `0–9` | Kinderzulage | — |
| `'10-18'` | `10+` | Kinderzulage | `age_bracket_coarse_mapping` (spans Kinder- & Ausbildungszulage) |
| `'19+'` | `10+` | Ausbildungszulage | — |
| *unset* | `10+` | Kinderzulage | `age_bracket_coarse_mapping` |

Mid-year boundary transitions (10th, 12th in ZH, 16th birthday) use month-weighting from `child.birth` when a month is provided, emitting `age_tier_mid_year_transition` (`severity: 'info'`).

## 3. Versioned Reference Tables (2025 / 2026, CHF / Month)

### 3.1 `Grundbeträge` (Betreibungsrechtliches Existenzminimum — Standard)
| Household Role | CHF / Month | CHF / Year |
| --- | :---: | :---: |
| Single parent living alone | 1,200 CHF | 14,400 CHF |
| Single parent with child(ren) in household (`Alleinerziehend`) | 1,350 CHF | 16,200 CHF |
| Child `0–9` years | 400 CHF | 4,800 CHF |
| Child `10+` years | 600 CHF | 7,200 CHF |

### 3.2 `Familienzulagen` (2025 / 2026)
| Region (`localRegion` / Default) | Kinderzulage | Ausbildungszulage | Notes |
| --- | :---: | :---: | --- |
| **Federal minimum (default)** | **215 CHF / mo** | **268 CHF / mo** | Used when `localRegion` unset or unmapped |
| **`CH-ZH` (Zürich)** | **215 CHF** (`0–11`) / **268 CHF** (`12–15`) | **268 CHF** (`15–25`) | Higher rate starts at age 12 |
| **`CH-GE` (Genf)** | **311 CHF** (1.–2. Kind) / **411 CHF** (3.+ Kind) | **415 CHF** (1.–2. Kind) / **515 CHF** (3.+ Kind) | Cantonal override; birth allowance informational |

*(If `localRegion` is used for a cantonal rate, emit `ch_cantonal_allowance_local` info warning noting that shared links without `localRegion` fall back to the federal minimum.)*

### 3.3 Living Costs Fallback
If `parent.livingCostAnnual` (rent share, KVG health insurance, etc.) is omitted, use transparent placeholder estimates (configurable in `chTables.ts`, e.g., 1,600 CHF/mo adult + 400 CHF/mo child) and emit `ch_default_living_costs_used` (`severity: 'warning'`).

## 4. Two-Stage Calculation Method (`Zweistufige Methode`, BGE 147 III 265)

### Stage 1 — `Existenzminimum` (`Notbedarf`)
- For each parent `p`: `minNeed_p = grundbetrag_p + livingCost_p`.
- For each child `k`: `barbedarfGross_k = grundbetrag_k + childcareCost_k + childLivingCostShare_k`.
- Subtract `Familienzulagen_k` and `ownIncomeAnnual_k`:
  - `barbedarfNet_k = max(0, barbedarfGross_k - familienzulage_k - ownIncome_k)`.

### Stage 2 — `Barunterhalt` & `Betreuungsunterhalt`
- **Residenzmodell (`otherParentCare < 40 %`):**
  - Payer's available surplus: `avail_p = max(0, net_p - minNeed_p)`.
  - Cover `barbedarfNet_k` first (`Barunterhalt`).
  - Caring parent's `Existenzminimum` deficit: `caringDeficit = max(0, minNeed_caring - net_caring)`.
  - Cover `caringDeficit` from payer's remaining surplus as **`Betreuungsunterhalt`** (assigned cleanly to the child(ren) cared for, emitting explicit trace lines separating `Barunterhalt` and `Betreuungsunterhalt`).
- **Alternierende Obhut (`40 % <= careShare <= 60 %`):**
  - Split `barbedarfNet_k` proportionally to each parent's surplus (`avail_a / (avail_a + avail_b)` vs. `avail_b / (avail_a + avail_b)`).
  - Account for each parent's direct care/household share and which parent receives `Familienzulagen`.
  - If a parent has an `Existenzminimum` deficit despite caring, cover proportionally as `Betreuungsunterhalt`.

### Stage 3 — `Überschussverteilung` (Surplus Distribution)
If combined surplus `totalSurplus > 0` after covering all `Existenzminimum`, `Barunterhalt`, and `Betreuungsunterhalt`:
- Assign shares: **2 shares per parent ("grosse Köpfe")** and **1 share per child ("kleine Köpfe")**.
- Add each child's surplus share (`totalSurplus * (1 / totalShares)`) to their `Barunterhalt`.
- **High-surplus note:** Emit `ch_high_surplus_info` if per-child surplus share exceeds a configurable ceiling (e.g., 1,500 CHF/mo) noting potential *Sparquote* / capping in cantonal practice.

## 5. Strict `Manko` Rule (Existenzminimum Protection)
- **Never** breach the paying parent's `betreibungsrechtliches Existenzminimum`.
- If `totalDemand > avail_payer`:
  - Cap payer's total cash transfer at `avail_payer`.
  - Priority order: (1) `Barunterhalt` (proportional across equal-rank children), (2) `Betreuungsunterhalt`, (3) `Überschuss` = 0.
  - Record exact shortfall in `result.shortfalls` and emit `ch_manko_detected` (`severity: 'warning'`, `originalTerm: 'Manko (BGE 147 III 265)'`).

## 6. Optional CH Spousal Support Sketch (`Nachehelicher Unterhalt`, Art. 125 ZGB)
- Calculated strictly after child `Barunterhalt` and `Betreuungsunterhalt`.
- Sketch uses surplus share ("grosser Kopf") or manual annual amount, never netting against `direct_to_child` transfers.

## 7. Patchwork & 3+ Co-Parenting
- **Patchwork (2 parents per child):** Supported natively. Each parent's `Existenzminimum` is protected once across all participating children; `Manko` scales proportionally across all minor children.
- **3+ Co-Parenting (`parentIds.length >= 3`):** Emits `multi_parent_national_fallback` warning and falls back to proportional multi-parent settlement for that child.

## 8. Reference Test Cases (Target: 2026, Currency: CHF)

| # | Scenario | Inputs (CHF / Month) | Expected Behavior |
| --- | --- | --- | --- |
| 1 | **Residenzmodell with surplus** | `A`: net 7,000, living 1,800 (single: need 3,000 → avail 4,000). `B`: net 4,000, living 1,600 (single parent: need 2,950 → avail 1,050). `child_1` (age 7, GB 400 + living 400 − FZ 215 = Barbedarf 585). | No Betreuungsunterhalt (B covers own need). Surplus = `4,000 + 1,050 − 585 = 4,465`. Total shares = `2+2+1 = 5` → child surplus `893`. Child total = `585 + 893 = 1,478 CHF / mo` (`A → B`). |
| 2 | **Betreuungsunterhalt (deficit)** | `A`: net 6,500, need 3,000 (avail 3,500). `B`: net 1,500, need 2,950 (deficit 1,450). `child_1` (age 3, Barbedarf 585). | `A` pays Barunterhalt `585` + Betreuungsunterhalt `1,450` = `2,035`. Remaining surplus `1,465` split 5 ways → child surplus `293`. Total `A → B` = **2,328 CHF / mo** (separate trace lines). |
| 3 | **Manko (Existenzminimum protected)** | `A`: net 3,400, need 3,000 (avail 400). `B`: net 1,500, need 2,950. `child_1` (Barbedarf 585). | `A` transfer capped strictly at **400 CHF / mo** (`avail`). `Barunterhalt` shortfall `185 CHF`, `Betreuungsunterhalt` shortfall `1,450 CHF`. `ch_manko_detected` warning + `shortfalls` populated. |
| 4 | **Alternierende Obhut 50 / 50** | `A`: net 7,000, need 3,150 (avail 3,850). `B`: net 5,000, need 3,150 (avail 1,850). `child_1` (age 11, GB 600 + living 400 − FZ 215 = 785). | Barbedarf 785 split proportionally to surplus (`3,850 : 1,850`), offset by 50 % direct care & FZ recipient; remaining surplus split 2:2:1. |
| 5 | **Cantonal `CH-GE` override** | Same as #1, with `localRegion: 'CH-GE'` | Uses Genf Kinderzulage **311 CHF / mo** instead of federal 215 CHF/mo (Barbedarf = `489 CHF/mo`) + emits `ch_cantonal_allowance_local` info warning. |
