import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { IDBFactory } from 'fake-indexeddb';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { generateShareV2QrSvg } from '../codec/qrExport';
import { decodeShareV2Hash, encodeShareV2Url } from '../codec/v2ShareCodec';
import { PrintSummarySheet } from '../components/PrintSummarySheet';
import { ResultPanel } from '../components/ResultPanel';
import { computeChildBenefitsSummary } from '../domain/childBenefits';
import { computeSpecialNeedsSummary } from '../domain/specialNeeds';
import { exportPrivateGrossNetJson, importPrivateGrossNetJson } from '../domain/grossNet/codec';
import { calculateGrossNet } from '../domain/grossNet/engine';
import { createDefaultGrossNetInput } from '../domain/grossNet/types';
import { importScenarioOrPartialJson } from '../domain/partialImport';
import { calculateScenarioWithAdapter } from '../domain/rulesetAdapter';
import { buildScopedExportPayload } from '../domain/scopedExport';
import { DEFAULT_SCENARIO_ID } from '../domain/types';
import { createDefaultV2Scenario, type V2ScenarioPayload } from '../domain/v2Types';
import { LEGAL_CATALOG } from '../i18n/legalCatalog';
import { getDeclutterLabels } from '../i18n/declutterLabels';
import { SUPPORTED_LOCALES } from '../i18n/locale';
import { UI_CATALOG } from '../i18n/uiCatalog';
import { fetchEcbLatestRate } from '../services/ecbFxRates';
import { createGrossNetStore } from '../storage/grossNetStore';
import { createScenarioStore, importStoreBackupJson } from '../storage/scenarioStore';

const BASE_URL = 'https://example.github.io/sharesketch/';

describe('ShareSketch E2E flow & SSR smoke tests', () => {
  it('Flow 1: roundtrips AT (Child-Pool), DE (spousal), and CH (Bar/Betreuung) through URL, QR, decode, and calculation', async () => {
    const scenarios: V2ScenarioPayload[] = [
      {
        ...createDefaultV2Scenario(),
        modelId: 'at_v1',
        year: 2026,
        childBenefitsPoolMode: true,
        child: {
          id: 'child_1',
          birth: '2016-01',
          careShareA: 0,
          taxCreditRecipient: 'parent_a',
          c: 'AT',
        },
        parents: {
          a: { netAnnual: 48000, pct: 0 },
          b: { netAnnual: 24000, pct: 0 },
        },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'de_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2018-01', careShareA: 0, c: 'DE' },
        parents: {
          a: { netAnnual: 60000, pct: 0, employmentStatus: 'employed' },
          b: { netAnnual: 24000, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'ch_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2023-01', careShareA: 0, c: 'CH' },
        parents: {
          a: { netAnnual: 6500 * 12, pct: 0, livingCostAnnual: 1800 * 12 },
          b: { netAnnual: 1500 * 12, pct: 0, livingCostAnnual: 1600 * 12 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'li_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2014-01', careShareA: 0, c: 'LI' },
        parents: {
          a: { netAnnual: 60000, pct: 0 },
          b: { netAnnual: 30000, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'lu_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2016-01', careShareA: 0, c: 'LU' },
        parents: {
          a: { netAnnual: 52200, pct: 0 },
          b: { netAnnual: 32200, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'be_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2016-01', careShareA: 0, c: 'BE' },
        parents: {
          a: { netAnnual: 45000, pct: 0 },
          b: { netAnnual: 15000, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'it_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2016-01', careShareA: 0, c: 'IT' },
        parents: {
          a: { netAnnual: 43200, pct: 0 },
          b: { netAnnual: 23200, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'fr_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2016-01', careShareA: 0, c: 'FR' },
        parents: {
          a: { netAnnual: 48000, pct: 0 },
          b: { netAnnual: 24000, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'nl_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2016-01', careShareA: 0.2, c: 'NL' },
        parents: {
          a: { netAnnual: 50000, pct: 0 },
          b: { netAnnual: 28000, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'ie_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2016-01', careShareA: 0, c: 'IE' },
        parents: {
          a: { netAnnual: 60000, pct: 0 },
          b: { netAnnual: 30000, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'mt_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2016-01', careShareA: 0, c: 'MT' },
        parents: {
          a: { netAnnual: 32000, pct: 0 },
          b: { netAnnual: 16000, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'uk_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2016-01', careShareA: 0, c: 'GB' },
        parents: {
          a: { netAnnual: 40000, pct: 0 },
          b: { netAnnual: 24000, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'us_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2016-01', careShareA: 0, c: 'US' },
        parents: {
          a: { netAnnual: 80000, pct: 0 },
          b: { netAnnual: 40000, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'ca_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2016-01', careShareA: 0.2, c: 'CA' },
        parents: {
          a: { netAnnual: 80000, pct: 0 },
          b: { netAnnual: 40000, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
      {
        ...createDefaultV2Scenario(),
        modelId: 'au_v1',
        year: 2026,
        child: { id: 'child_1', birth: '2016-01', careShareA: 0.1, c: 'AU' },
        parents: {
          a: { netAnnual: 95000, pct: 0 },
          b: { netAnnual: 55000, pct: 0 },
        },
        spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
      },
    ];

    for (const payload of scenarios) {
      expect(payload.v).toBe(2);

      const encoded = encodeShareV2Url(payload, BASE_URL);
      expect(encoded.ok).toBe(true);
      if (!encoded.ok) continue;

      const qr = await generateShareV2QrSvg(payload, BASE_URL);
      expect(qr.ok).toBe(true);
      if (qr.ok) {
        expect(qr.url).toBe(encoded.url);
        expect(qr.svg).toContain('<svg');
      }

      const decoded = decodeShareV2Hash(encoded.url);
      expect(decoded.ok).toBe(true);
      if (!decoded.ok) continue;

      expect(calculateScenarioWithAdapter(decoded.payload)).toEqual(
        calculateScenarioWithAdapter(payload),
      );
    }
  });

  it('Flow 2: SSR-renders PrintSummarySheet for CH (Bar/Betreuung + spousal + QR) and AT (Child-Pool) in all 7 locales without private leaks', async () => {
    const chPayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2023-01', careShareA: 0, c: 'CH' },
      parents: {
        a: { netAnnual: 6500 * 12, pct: 0, livingCostAnnual: 1800 * 12 },
        b: { netAnnual: 1500 * 12, pct: 0, livingCostAnnual: 1600 * 12 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const chResult = calculateScenarioWithAdapter(chPayload, { localRegion: 'CH-ZH' });
    const chBenefits = computeChildBenefitsSummary(chPayload, chResult, { localRegion: 'CH-ZH' });
    const chQr = await generateShareV2QrSvg(chPayload, BASE_URL);
    expect(chQr.ok).toBe(true);
    const chQrDataUrl = chQr.ok
      ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(chQr.svg)}`
      : null;

    for (const { code: locale } of SUPPORTED_LOCALES) {
      const ui = UI_CATALOG[locale];
      const html = renderToStaticMarkup(
        <PrintSummarySheet
          payload={chPayload}
          result={chResult}
          childBenefits={chBenefits}
          primaryCountry="CH"
          localRegion="CH-ZH"
          localLabel="Variante 1"
          locale={locale}
          ui={ui}
          qrDataUrl={chQrDataUrl}
        />,
      );
      expect(html).toContain('print-qr-img');
      expect(html).toContain('data:image/svg+xml');
      expect(html).toContain('Barunterhalt');
      expect(html).toContain('Betreuungsunterhalt');
      expect(html).toContain(ui.printPrivateExcludedNote);
      expect(html).not.toContain('sharesketch_gross_net_private');
      expect(html).not.toContain('fxRatesToEur');
    }

    const atPayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      childBenefitsPoolMode: true,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0.5, specialNeedsAnnual: 1200, c: 'AT' },
      parents: {
        a: { netAnnual: 48000, pct: 0 },
        b: { netAnnual: 24000, pct: 0 },
      },
    };
    const atResult = calculateScenarioWithAdapter(atPayload);
    const atBenefits = computeChildBenefitsSummary(atPayload, atResult);
    const atSpecialNeeds = computeSpecialNeedsSummary(atPayload, atResult.currency);

    for (const { code: locale } of SUPPORTED_LOCALES) {
      const ui = UI_CATALOG[locale];
      const html = renderToStaticMarkup(
        <PrintSummarySheet
          payload={atPayload}
          result={atResult}
          childBenefits={atBenefits}
          specialNeeds={atSpecialNeeds}
          primaryCountry="AT"
          locale={locale}
          ui={ui}
        />,
      );
      expect(html).toContain(ui.benefitsPoolResultTitle);
      expect(html).toContain(ui.specialNeedsCardTitle);
      expect(html).toContain(ui.printSheetTitle);
      expect(html).not.toContain('sharesketch_gross_net_private');
    }
  });

  it('Flow 3: SSR-renders ResultPanel for CH and AT in all 7 locales with breakdown, spousal sketch, warnings, and disclaimer', () => {
    const chPayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'ch_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2019-01', careShareA: 0, c: 'CH' },
      parents: {
        a: { netAnnual: 96000, pct: 0, livingCostAnnual: 21600 },
        b: { netAnnual: 30000, pct: 0, livingCostAnnual: 19200 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const chResult = calculateScenarioWithAdapter(chPayload, { localRegion: 'CH-GE' });
    const chBenefits = computeChildBenefitsSummary(chPayload, chResult, { localRegion: 'CH-GE' });

    for (const { code: locale } of SUPPORTED_LOCALES) {
      const ui = UI_CATALOG[locale];
      const html = renderToStaticMarkup(
        <ResultPanel
          result={chResult}
          modelId="ch_v1"
          primaryCountry="CH"
          localRegion="CH-GE"
          showMonthly={true}
          onToggleMonthly={() => undefined}
          childBenefits={chBenefits}
          onToggleChildBenefitsPool={() => undefined}
          locale={locale}
          ui={ui}
        />,
      );
      expect(html).toContain(ui.chBreakdownTitle);
      expect(html).toContain(ui.spousalSketchChTwoStage);
      expect(html).toContain(getDeclutterLabels(locale).legalNotesDetailsTitle.replace(/&/g, '&amp;'));
      expect(html).toContain('CH-GE');
    }

    const atPayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'at_v1',
      year: 2026,
      childBenefitsPoolMode: true,
      child: { id: 'child_1', birth: '2014-01', careShareA: 0, specialNeedsAnnual: 1500, c: 'AT' },
      parents: {
        a: { netAnnual: 50000, pct: 0 },
        b: { netAnnual: 0, pct: 0 },
      },
      spousal: { enabled: true, mode: 'income_diff_pct', diffPct: 0 },
    };
    const atResult = calculateScenarioWithAdapter(atPayload);
    const atBenefits = computeChildBenefitsSummary(atPayload, atResult);
    const atSpecialNeeds = computeSpecialNeedsSummary(atPayload, atResult.currency);

    for (const { code: locale } of SUPPORTED_LOCALES) {
      const ui = UI_CATALOG[locale];
      const html = renderToStaticMarkup(
        <ResultPanel
          result={atResult}
          modelId="at_v1"
          primaryCountry="AT"
          showMonthly={false}
          onToggleMonthly={() => undefined}
          childBenefits={atBenefits}
          specialNeeds={atSpecialNeeds}
          onToggleChildBenefitsPool={() => undefined}
          locale={locale}
          ui={ui}
        />,
      );
      expect(html).toContain(ui.spousalSketchAt33);
      expect(html).toContain(ui.benefitsPoolResultTitle);
      expect(html).toContain(ui.specialNeedsCardTitle);
      expect(html).toContain(LEGAL_CATALOG[locale].jurisdictions.AT!.note);
      expect(html).toContain(LEGAL_CATALOG[locale].legalScopeNote);
      expect(html).not.toContain(LEGAL_CATALOG[locale].modelScopeNote);
      expect(html).toContain('https://www.ris.bka.gv.at');
    }

    const genericPayload: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'generic_v1',
      year: 2026,
      child: { id: 'child_1', careShareA: 0.5, c: 'AT' },
      parents: {
        a: { netAnnual: 40000, pct: 20 },
        b: { netAnnual: 20000, pct: 20 },
      },
    };
    const genericResult = calculateScenarioWithAdapter(genericPayload);
    const genericBenefits = computeChildBenefitsSummary(genericPayload, genericResult);
    const genericHtml = renderToStaticMarkup(
      <ResultPanel
        result={genericResult}
        modelId="generic_v1"
        primaryCountry="AT"
        showMonthly={false}
        onToggleMonthly={() => undefined}
        childBenefits={genericBenefits}
        onToggleChildBenefitsPool={() => undefined}
        locale="de"
        ui={UI_CATALOG.de}
      />,
    );
    expect(genericHtml).toContain(LEGAL_CATALOG.de.modelScopeNote);
    expect(genericHtml).toContain(LEGAL_CATALOG.de.jurisdictions.generic.label);
    expect(genericHtml).not.toContain('https://www.ris.bka.gv.at');
    expect(genericHtml).not.toContain(UI_CATALOG.de.benefitsCardTitle);
    expect(genericHtml).not.toContain('Unverbindliches generisches Proportionsmodell');
  });

  it('Flow 4: mocks ECB FX for USD/GBP, computes Gross-to-Net, rejects private JSON in share/backup importers, and roundtrips IndexedDB stores', async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes('base=USD')) {
        return new Response(JSON.stringify({ date: '2026-12-24', rates: { EUR: 0.9 } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('base=GBP')) {
        return new Response(JSON.stringify({ date: '2026-12-24', rates: { EUR: 1.2 } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('Not Found', { status: 404 });
    };

    const usdQuote = await fetchEcbLatestRate('USD', 'EUR', {
      fetchImpl: mockFetch,
      bypassCache: true,
    });
    const gbpQuote = await fetchEcbLatestRate('GBP', 'EUR', {
      fetchImpl: mockFetch,
      bypassCache: true,
    });
    expect(usdQuote.ok).toBe(true);
    expect(gbpQuote.ok).toBe(true);
    if (!usdQuote.ok || !gbpQuote.ok) return;

    const gnInput = createDefaultGrossNetInput({
      slotId: DEFAULT_SCENARIO_ID,
      parentId: 'parent_a',
      country: 'AT',
      year: 2026,
      currency: 'EUR',
      childrenUnder18Count: 1,
      children18PlusCount: 0,
      isPrimaryCarerAnyChild: false,
      isCashPayerAnyChild: true,
    });
    gnInput.fxRatesToEur = {
      USD: usdQuote.quote.rate,
      GBP: gbpQuote.quote.rate,
    };
    gnInput.positions = [
      { id: 'pos_1', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 1, currency: 'EUR' },
      { id: 'pos_2', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 1, currency: 'USD' },
      { id: 'pos_3', kind: 'other_net', basis: 'net', amount: 1000, multiplier: 1, currency: 'GBP' },
    ];

    const gnRes = calculateGrossNet(gnInput);
    expect(gnRes.maintenanceNetAnnual).toBeCloseTo(3100, 2);

    const exported = exportPrivateGrossNetJson(gnInput, false);
    const reimported = importPrivateGrossNetJson(exported);
    expect(reimported.ok).toBe(true);
    expect(importScenarioOrPartialJson(exported).ok).toBe(false);
    expect(importStoreBackupJson(exported).ok).toBe(false);

    const idb = new IDBFactory();
    const scenarioStore = await createScenarioStore({ indexedDB: idb });
    const gnStore = await createGrossNetStore({ indexedDB: idb });
    expect(scenarioStore.backend).toBe('indexeddb');
    expect(gnStore.backend).toBe('indexeddb');

    await scenarioStore.save({
      id: DEFAULT_SCENARIO_ID,
      updatedAt: Date.now(),
      payload: createDefaultV2Scenario(),
      localMeta: { countryPeriods: [['AT']], label: 'Smoke Test' },
    });
    await gnStore.save(DEFAULT_SCENARIO_ID, 'parent_a', gnInput);

    expect(await scenarioStore.list()).toHaveLength(1);
    expect((await gnStore.load(DEFAULT_SCENARIO_ID, 'parent_a'))?.fxRatesToEur).toEqual({
      USD: 0.9,
      GBP: 1.2,
    });

    await scenarioStore.clear();
    await gnStore.clear();
    expect(await scenarioStore.list()).toHaveLength(0);
    expect(await gnStore.listParentIdsForSlot(DEFAULT_SCENARIO_ID)).toHaveLength(0);
  });

  it('Flow 5: validates offline PWA manifest uses GitHub-Pages-safe relative paths', () => {
    const raw = readFileSync(resolve(process.cwd(), 'public/manifest.webmanifest'), 'utf8');
    const manifest = JSON.parse(raw) as {
      name: string;
      start_url: string;
      scope: string;
      display: string;
      icons: Array<{ src: string; type: string }>;
    };
    expect(manifest.name).toBe('ShareSketch');
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons[0].src).toBe('./icon.svg');
  });

  it('Flow 6: SSR-renders PrintSummarySheet for scoped parent_c excerpt without leaking parent_b or unrelated spousal', () => {
    const patchwork: V2ScenarioPayload = {
      ...createDefaultV2Scenario(),
      modelId: 'generic_v1',
      year: 2026,
      child: { id: 'child_1', birth: '2016-01', careShareA: 0.5 },
      children: [
        {
          id: 'child_2',
          birth: '2020-05',
          careShareA: 0.4,
          parentShares: { parent_a: 0.4, parent_c: 0.6 },
          parentPcts: { parent_a: 18, parent_c: 15 },
        },
      ],
      parents: {
        a: { netAnnual: 50000, pct: 20 },
        b: { netAnnual: 77777, pct: 18 },
      },
      extraParents: [{ id: 'parent_c', netAnnual: 42000, pct: 15 }],
      spousal: {
        enabled: true,
        mode: 'manual',
        manualAnnual: 3600,
        manualPayer: 'parent_a',
      },
      extraSpousals: [
        {
          enabled: true,
          mode: 'manual',
          parentIds: ['parent_a', 'parent_c'],
          manualAnnual: 2400,
          manualPayer: 'parent_c',
        },
      ],
    };

    const scoped = buildScopedExportPayload(patchwork, { kind: 'parent', parentId: 'parent_c' });
    const result = calculateScenarioWithAdapter(scoped.payload);
    const benefits = computeChildBenefitsSummary(scoped.payload, result);

    const html = renderToStaticMarkup(
      <PrintSummarySheet
        payload={scoped.payload}
        result={result}
        childBenefits={benefits}
        primaryCountry="AT"
        locale="de"
        ui={UI_CATALOG.de}
      />,
    );

    expect(html).not.toContain('77.777');
    expect(html).not.toContain('77777');
    expect(html).not.toContain('3.600');
    expect(html).not.toContain('Elternteil C');
    expect(html).toContain('2.400');
    expect(html).toContain('42.000');
  });
});
