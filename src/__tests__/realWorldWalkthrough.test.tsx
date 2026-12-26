import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { generateShareV2QrSvg } from '../codec/qrExport';
import { decodeShareV2Hash, encodeShareV2Url } from '../codec/v2ShareCodec';
import { PrintSummarySheet } from '../components/PrintSummarySheet';
import { computeNextAgeTransitions } from '../domain/ageTransitions';
import { computeChildBenefitsSummary } from '../domain/childBenefits';
import { buildExampleScenario } from '../domain/exampleScenarios';
import { exportPrivateGrossNetJson, importPrivateGrossNetJson } from '../domain/grossNet/codec';
import { calculateGrossNet } from '../domain/grossNet/engine';
import { createDefaultGrossNetInput } from '../domain/grossNet/types';
import { importScenarioOrPartialJson, mergePartialImport } from '../domain/partialImport';
import { loadV2RulesetAdapter } from '../domain/rulesetRegistry';
import { buildScopedExportPayload } from '../domain/scopedExport';
import { computeSpecialNeedsSummary } from '../domain/specialNeeds';
import { LEGAL_CATALOG } from '../i18n/legalCatalog';
import { renderPromptTemplate } from '../i18n/promptTemplates';
import { UI_CATALOG } from '../i18n/uiCatalog';

const BASE_URL = 'https://example.github.io/sharesketch/';

function extractJsonBlock(text: string): string {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) {
    throw new Error('No JSON object found in prompt text');
  }
  return text.slice(start, end + 1);
}

describe('real-world anonymized walkthrough tests', () => {
  it('Case A: AT patchwork → prompt JSON → fenced partial import → scoped child export → QR + A4 print', async () => {
    const prompt = renderPromptTemplate('income_doc', 'de', 'parent_a');
    const templateJson = JSON.parse(extractJsonBlock(prompt)) as {
      v: number;
      partial: boolean;
      year: number;
      parents: { parent_a: { netAnnual: number } };
    };
    templateJson.parents.parent_a.netAnnual = 58000;
    const fenced = '```json\n' + JSON.stringify(templateJson, null, 2) + '\n```';

    const parsed = importScenarioOrPartialJson(fenced);
    expect(parsed.ok && parsed.kind === 'partial').toBe(true);
    if (!parsed.ok || parsed.kind !== 'partial') return;

    const { payload: base } = buildExampleScenario('patchwork', 'at_v1', 2026);
    const mergedRes = mergePartialImport(base, parsed.partial);
    expect(mergedRes.ok).toBe(true);
    if (!mergedRes.ok) return;

    const enriched = {
      ...mergedRes.payload,
      childBenefitsPoolMode: true,
      child: { ...mergedRes.payload.child, specialNeedsAnnual: 1200 },
    };
    expect(enriched.parents.a.netAnnual).toBe(58000);

    const adapter = await loadV2RulesetAdapter('at_v1');
    const fullResult = adapter.calculate(enriched);
    expect(fullResult.childSupport.totalDemand).toBeGreaterThan(0);

    const transitions = computeNextAgeTransitions(enriched);
    expect(transitions.length).toBeGreaterThan(0);

    const scoped = buildScopedExportPayload(enriched, { kind: 'child', childId: 'child_1' });
    expect(scoped.summary.isFiltered).toBe(true);
    expect(scoped.payload.extraParents).toBeUndefined();
    expect(scoped.payload.spousal).toBeUndefined();
    expect(scoped.payload.extraSpousals).toBeUndefined();

    const encoded = encodeShareV2Url(scoped.payload, BASE_URL);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;
    const decoded = decodeShareV2Hash(encoded.url);
    expect(decoded.ok).toBe(true);
    const qr = await generateShareV2QrSvg(scoped.payload, BASE_URL);
    expect(qr.ok).toBe(true);

    const scopedResult = adapter.calculate(scoped.payload);
    const benefits = computeChildBenefitsSummary(scoped.payload, scopedResult);
    const specialNeeds = computeSpecialNeedsSummary(scoped.payload, scopedResult.currency);
    const html = renderToStaticMarkup(
      <PrintSummarySheet
        payload={scoped.payload}
        result={scopedResult}
        childBenefits={benefits}
        specialNeeds={specialNeeds}
        ageTransitions={computeNextAgeTransitions(scoped.payload)}
        primaryCountry="AT"
        locale="de"
        ui={UI_CATALOG.de}
        qrDataUrl={qr.ok ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr.svg)}` : null}
      />,
    );
    expect(html).not.toContain('gross_net_private');
    expect(html).not.toContain('Elternteil C');
    expect(html).not.toContain('Ehegattenunterhalt');
    expect(html).toContain(LEGAL_CATALOG.de.nonBindingDisclaimer.slice(0, 20));
  });

  it('Case B: CH two-stage + private Gross-to-Net → reject share import → apply net → A4 print', async () => {
    const chInput = {
      ...createDefaultGrossNetInput({
        slotId: 'slot_1',
        parentId: 'parent_a',
        country: 'CH',
        scenarioCountry: 'CH',
        year: 2026,
        currency: 'CHF',
        localRegion: 'CH-ZH',
        childrenUnder18Count: 1,
        children18PlusCount: 0,
        isPrimaryCarerAnyChild: false,
        isCashPayerAnyChild: true,
      }),
      positions: [{ id: 'pos_1', kind: 'employed' as const, basis: 'gross' as const, amount: 7500, multiplier: 13 }],
      ch: { ageBand: '35_44' as const, pillar3aAnnual: 7000, childTaxDeductionChildren: 1 },
    };

    const gnRes = calculateGrossNet(chInput, 'CH-ZH');
    expect(gnRes.currency).toBe('CHF');
    expect(gnRes.maintenanceNetAnnual).toBeGreaterThan(50000);

    const privateJson = exportPrivateGrossNetJson(chInput, false);
    expect(importPrivateGrossNetJson(privateJson).ok).toBe(true);
    expect(importScenarioOrPartialJson(privateJson).ok).toBe(false);

    const { payload: chScenario } = buildExampleScenario('residenz', 'ch_v1', 2026);
    const updatedCh = {
      ...chScenario,
      parents: {
        ...chScenario.parents,
        a: { ...chScenario.parents.a, netAnnual: Math.round(gnRes.maintenanceNetAnnual) },
      },
    };
    const chAdapter = await loadV2RulesetAdapter('ch_v1');
    const chResult = chAdapter.calculate(updatedCh);
    expect(chResult.currency).toBe('CHF');
    const firstChild = chResult.childSupport.perChild[0];
    expect(firstChild.chBreakdown).toBeDefined();

    const html = renderToStaticMarkup(
      <PrintSummarySheet
        payload={updatedCh}
        result={chResult}
        childBenefits={computeChildBenefitsSummary(updatedCh, chResult, { localRegion: 'CH-ZH' })}
        specialNeeds={computeSpecialNeedsSummary(updatedCh, chResult.currency)}
        primaryCountry="CH"
        locale="de"
        ui={UI_CATALOG.de}
      />,
    );
    expect(html).toContain('Barunterhalt');
    expect(html).not.toContain('gross_net_private');
    expect(html).not.toContain('pillar3aAnnual');
  });

  it('Case C: all 10 extra2 native gross_net_private prompt templates embed valid private JSON', () => {
    const extra2Locales = ['es', 'da', 'sv', 'nb', 'fi', 'is', 'hr', 'bs', 'sr', 'sl'] as const;
    for (const locale of extra2Locales) {
      const prompt = renderPromptTemplate('gross_net_private', locale, 'parent_a');
      const jsonBlock = extractJsonBlock(prompt);
      const res = importPrivateGrossNetJson(jsonBlock);
      expect(res.ok, `${locale} gross_net_private prompt JSON should validate`).toBe(true);
    }
  });
});
