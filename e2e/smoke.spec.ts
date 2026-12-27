import { inflateRawSync } from 'node:zlib';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

function decodeShareHash(urlOrHash: string): Record<string, unknown> {
  const hashIdx = urlOrHash.indexOf('#');
  const hash = hashIdx >= 0 ? urlOrHash.slice(hashIdx) : urlOrHash;
  const match = hash.match(/s=z\.([A-Za-z0-9_-]+)/);
  if (!match) {
    throw new Error(`Expected compressed #s=z. share hash, got: ${urlOrHash}`);
  }
  const b64 = match[1].replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const inflated = inflateRawSync(Buffer.from(padded, 'base64')).toString('utf8');
  return JSON.parse(inflated) as Record<string, unknown>;
}

function trackErrors(page: Page): { pageErrors: Error[]; consoleErrors: string[] } {
  const pageErrors: Error[] = [];
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  return { pageErrors, consoleErrors };
}

test.describe('ShareSketch browser E2E smoke tests', () => {
  test('starts neutrally, loads opt-in example, and undoes back to neutral', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    const parentANet = page.locator('#parent-a-net');
    const careSlider = page.locator('#care-share-slider');
    await expect(parentANet).toHaveValue('0');
    await expect(careSlider).toHaveValue('50');
    await expect(page.locator('.slots-tab-body')).toHaveCount(0);
    await expect(page.locator('header.app-header')).not.toContainText('IndexedDB');

    await page.locator('.empty-start-actions button[data-example="residenz"]').click();

    await expect(parentANet).not.toHaveValue('0');
    const flowSummary = page.locator('.flow-summary-text').first();
    await expect(flowSummary).not.toContainText(/\b0,00\s*€|\b€\s*0\.00/);

    // Undo button (↶)
    await page.locator('.slots-actions button', { hasText: '↶' }).click();
    await expect(parentANet).toHaveValue('0');
    await expect(careSlider).toHaveValue('50');

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('lazy-loads national rulesets (at_v1, es_v1) and shows age-tier transition preview', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await page.locator('.empty-start-actions button[data-example="residenz"]').click();

    const modelSelect = page.locator('header select.model-select').first();
    await modelSelect.selectOption('at_v1');
    await expect(modelSelect).toHaveValue('at_v1');
    await expect(page.locator('details.legal-notes-details')).toBeVisible();
    await expect(page.locator('details.legal-notes-details')).not.toHaveAttribute('open', '');

    // Switch child age input to birth date mode and enter a year right before tier 6
    const scenarioYear = Number(await page.locator('#scenario-year').inputValue());
    const birthModeBtn = page.locator('button', { hasText: /Geburtsdatum|Birth date/i }).first();
    await birthModeBtn.click();
    await page.locator('#child-birth-year').fill(String(scenarioYear - 5));
    await page.locator('#child-birth-year').blur();

    await expect(page.locator('.direct-child-notice', { hasText: /6/ }).first()).toBeVisible();

    // Switch to lazy-loaded es_v1 model
    await modelSelect.selectOption('es_v1');
    await expect(modelSelect).toHaveValue('es_v1');

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('lazy-loads locales (es, hr) and never leaks lang or region into share hash', async ({
    context,
    page,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const errors = trackErrors(page);
    await page.goto('/');

    await page.locator('.empty-start-actions button[data-example="residenz"]').click();

    const langSelect = page.locator('select.lang-select');
    await langSelect.selectOption('es');
    await expect(page.locator('.share-bar .share-bar-title')).toHaveText('Compartir y exportar');

    await langSelect.selectOption('hr');
    await expect(page.locator('.share-bar .share-bar-title')).toHaveText('Dijeljenje i izvoz');

    await page.locator('.share-bar button.btn-primary').click();
    const copiedUrl = await page.evaluate(() => navigator.clipboard.readText());
    const payload = decodeShareHash(copiedUrl);

    expect(payload).not.toHaveProperty('lang');
    expect(payload).not.toHaveProperty('region');
    expect(payload).not.toHaveProperty('localRegion');
    expect(copiedUrl).not.toContain('gross_net_private');

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('applies private gross-to-net result without leaking private data to a fresh share context', async ({
    browser,
    context,
    page,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const errors = trackErrors(page);
    await page.goto('/');

    const parentANet = page.locator('#parent-a-net');
    await parentANet.click();
    await page.keyboard.type('1200');
    await expect(parentANet).toHaveValue('1200');

    const parentACalcBtn = page.locator('.parent-card.parent-a .btn-inline-calc');
    await parentACalcBtn.click();
    await expect(page.locator('.gross-net-modal')).toBeVisible();

    const firstAmt = page.locator('.gross-net-modal input[id^="gn-amt-"]').first();
    await firstAmt.click();
    await page.keyboard.press('End');
    await page.keyboard.type('1200');
    await expect(firstAmt).toHaveValue('1200');
    await firstAmt.fill('3500,5');
    await firstAmt.blur();
    await expect(firstAmt).toHaveValue('3500.5');
    await firstAmt.fill('3500');
    await firstAmt.blur();

    await page.locator('.gross-net-apply-actions button.btn-primary').click();
    await expect(page.locator('.gross-net-modal')).toBeHidden();

    await expect(page.locator('#parent-a-net')).not.toHaveValue('1200');
    await expect(page.locator('#parent-a-net')).not.toHaveValue('0');
    const appliedNet = Number(await page.locator('#parent-a-net').inputValue());
    expect(appliedNet).toBeGreaterThan(0);
    await expect(parentACalcBtn).toHaveClass(/has-saved/);

    await page.locator('.share-bar button.btn-primary').click();
    const copiedUrl = await page.evaluate(() => navigator.clipboard.readText());
    const decoded = decodeShareHash(copiedUrl);
    expect(JSON.stringify(decoded)).not.toContain('gross_net');
    expect(JSON.stringify(decoded)).not.toContain('positions');

    // Open share URL in a brand-new isolated context
    const freshContext = await browser.newContext();
    const freshPage = await freshContext.newPage();
    const freshErrors = trackErrors(freshPage);
    await freshPage.goto(copiedUrl);

    await expect(freshPage.locator('#parent-a-net')).toHaveValue(String(appliedNet));
    const freshCalcBtn = freshPage.locator('.parent-card.parent-a .btn-inline-calc');
    await expect(freshCalcBtn).not.toHaveClass(/has-saved/);

    const privateCount = await freshPage.evaluate(async () => {
      return await new Promise<number>((resolve) => {
        const req = indexedDB.open('sharesketch_v1', 2);
        req.onerror = () => resolve(0);
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('gross_net_private')) {
            db.close();
            resolve(0);
            return;
          }
          const tx = db.transaction('gross_net_private', 'readonly');
          const countReq = tx.objectStore('gross_net_private').count();
          countReq.onsuccess = () => {
            db.close();
            resolve(countReq.result);
          };
          countReq.onerror = () => {
            db.close();
            resolve(-1);
          };
        };
      });
    });
    expect(privateCount).toBe(0);

    expect(freshErrors.pageErrors).toEqual([]);
    expect(freshErrors.consoleErrors).toEqual([]);
    await freshContext.close();

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('renders cleanly at 320px mobile width and toggles dark/light theme', async ({ page }) => {
    const errors = trackErrors(page);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(325);

    const beforeTheme = await page.evaluate(() =>
      document.documentElement.getAttribute('data-theme'),
    );
    await page.locator('header button[aria-pressed]').first().click();
    const afterTheme = await page.evaluate(() =>
      document.documentElement.getAttribute('data-theme'),
    );

    expect(afterTheme).toBeTruthy();
    expect(afterTheme).not.toBe(beforeTheme);

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('exports a privacy-scoped child extract without unrelated parent or spousal claims', async ({
    browser,
    context,
    page,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const errors = trackErrors(page);
    await page.goto('/');

    await page.locator('.empty-start-actions button[data-example="patchwork"]').click();
    await expect(page.locator('#export-scope-select')).toBeVisible();

    await page.locator('#export-scope-select').selectOption('child:child_2');
    await expect(page.locator('.share-scope-summary')).toBeVisible();

    await page.locator('.share-bar button.btn-primary').click();
    const copiedUrl = await page.evaluate(() => navigator.clipboard.readText());
    const decoded = decodeShareHash(copiedUrl);

    expect(decoded).not.toHaveProperty('extraParents');
    expect(decoded).not.toHaveProperty('spousal');
    expect(decoded).not.toHaveProperty('spousals');
    expect(decoded).not.toHaveProperty('children');
    expect((decoded.child as { id?: string } | undefined)?.id).toBe('child_1');

    const freshContext = await browser.newContext();
    const freshPage = await freshContext.newPage();
    const freshErrors = trackErrors(freshPage);
    await freshPage.goto(copiedUrl);

    await expect(freshPage.locator('.parent-card')).toHaveCount(2);
    expect(freshErrors.pageErrors).toEqual([]);
    expect(freshErrors.consoleErrors).toEqual([]);
    await freshContext.close();

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('handles patchwork (3+ parents) and spousal support tab updates', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await page.locator('.empty-start-actions button[data-example="patchwork"]').click();
    await expect(page.locator('.parent-card')).toHaveCount(3);

    // Click the first spousal tab (already present in patchwork example)
    await page.locator('.tab-strip button[role="tab"]', { hasText: /Ehegatten|Spousal/i }).first().click();
    const spousalInput = page.locator('#spousal-manual-amount');
    await expect(spousalInput).toBeVisible();
    await spousalInput.fill('2400');
    await spousalInput.blur();

    await expect(page.locator('.result-panel, .results-column, main')).toContainText(/2[.,\s]?400/);

    // Verify Variante 1B: switching child_2 to 1 parent shows obligation-only notice cleanly
    await page.locator('.tab-strip button[role="tab"]', { hasText: /Kind 2|Child 2/i }).first().click();
    await page.locator('.parent-card.parent-extra input[type="checkbox"]').uncheck();
    await expect(page.locator('#care-share-slider')).toHaveCount(0);
    await expect(page.locator('.direct-child-notice')).toBeVisible();

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('opens QR modal with SVG image, closes with Escape, and renders safe print summary', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await page.locator('.empty-start-actions button[data-example="residenz"]').click();

    // Open QR modal
    await page.locator('.share-bar button[data-action="qr"]').click();

    const qrDialog = page.locator('[role="dialog"][aria-labelledby="qr-modal-title"]');
    await expect(qrDialog).toBeVisible();
    const qrImg = qrDialog.locator('img[src^="data:image/svg+xml"]');
    await expect(qrImg).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(qrDialog).toBeHidden();

    // Check A4 print summary DOM exists and leaks no private gross-net marker
    const printSheet = page.locator('article.print-summary-sheet');
    await expect(printSheet).toBeAttached();
    const printText = await printSheet.textContent();
    expect(printText ?? '').not.toContain('gross_net_private');

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('supports skip link, Escape closing Prompt Library, and Ctrl+Z undo', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    const skipLink = page.locator('a.skip-link');
    await expect(skipLink).toHaveAttribute('href', '#main-content');
    await skipLink.focus();
    await expect(skipLink).toBeFocused();

    // Open Prompt Library modal inside collapsible advanced share details
    await page.locator('.share-backup-details summary').click();
    await page.locator('.share-bar button[data-action="prompts"]').click();
    const promptDialog = page.locator('[role="dialog"][aria-labelledby="prompt-modal-title"]');
    await expect(promptDialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(promptDialog).toBeHidden();

    // Load example, blur button, and press Ctrl+Z to undo back to neutral
    const parentANet = page.locator('#parent-a-net');
    await page.locator('.empty-start-actions button[data-example="residenz"]').click();
    await expect(parentANet).not.toHaveValue('0');

    await page.locator('header h1').first().click();
    await page.keyboard.press('Control+z');
    await expect(parentANet).toHaveValue('0');

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('traps Tab focus inside modal dialogs and restores focus to trigger on Escape', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await page.locator('.share-backup-details summary').click();
    const promptTrigger = page.locator('.share-bar button[data-action="prompts"]');
    await promptTrigger.focus();
    await promptTrigger.click();

    const dialog = page.locator('[role="dialog"][aria-labelledby="prompt-modal-title"]');
    await expect(dialog).toBeVisible();

    const focusedInsideAfterOpen = await page.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"][aria-labelledby="prompt-modal-title"]');
      return Boolean(dlg && document.activeElement && dlg.contains(document.activeElement));
    });
    expect(focusedInsideAfterOpen).toBe(true);

    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const stillInside = await page.evaluate(() => {
        const dlg = document.querySelector('[role="dialog"][aria-labelledby="prompt-modal-title"]');
        return Boolean(dlg && document.activeElement && dlg.contains(document.activeElement));
      });
      expect(stillInside, `Tab #${i + 1} should stay trapped in dialog`).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(promptTrigger).toBeFocused();

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('renders A4 print summary layout cleanly under print media emulation', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    await page.locator('.empty-start-actions button[data-example="residenz"]').click();
    await page.locator('header select.model-select').first().selectOption('at_v1');
    await expect(page.locator('header select.model-select').first()).toHaveValue('at_v1');

    await page.emulateMedia({ media: 'print' });

    await expect(page.locator('article.print-summary-sheet')).toBeVisible();
    await expect(page.locator('.app-header')).toBeHidden();
    await expect(page.locator('.share-bar')).toBeHidden();

    const printText = (await page.locator('article.print-summary-sheet').textContent()) ?? '';
    expect(printText).toContain('at_v1');
    expect(printText).not.toContain('gross_net_private');

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('imports Markdown-fenced anonymized partial JSON via modal walkthrough', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    // Open Import JSON modal inside collapsible advanced share details
    await page.locator('.share-backup-details summary').click();
    await page.locator('.share-bar button[data-action="import-json"]').click();
    const importDialog = page.locator('[role="dialog"][aria-labelledby="import-modal-title"]');
    await expect(importDialog).toBeVisible();

    const fencedJson = [
      '```json',
      '{ "v": 2, "partial": true, "year": 2026, "parents": { "parent_a": { "netAnnual": 54321 } } }',
      '```',
    ].join('\n');
    await page.locator('#json-paste-input').fill(fencedJson);
    await importDialog.locator('button.btn-primary').click();

    await expect(importDialog).toBeHidden();
    await expect(page.locator('#parent-a-net')).toHaveValue('54321');

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('recommends local country/model from timezone on neutral startup (Variante A)', async ({
    browser,
  }) => {
    const tzContext = await browser.newContext({ timezoneId: 'Europe/Zurich' });
    const tzPage = await tzContext.newPage();
    const errors = trackErrors(tzPage);

    await tzPage.goto('/');

    // Startup remains neutral (generic_v1, 0 net income) with CH/CHF pre-selected locally
    await expect(tzPage.locator('header select.model-select').first()).toHaveValue('generic_v1');
    await expect(tzPage.locator('#parent-a-net')).toHaveValue('0');

    const hintBanner = tzPage.locator('.country-hint-banner');
    await expect(hintBanner).toBeVisible();
    await expect(hintBanner).toContainText('CH');
    await expect(hintBanner).toContainText('ch_v1');

    // 1-click switch activates ch_v1 and dismisses recommendation banner
    await hintBanner.locator('button.btn-primary').click();
    await expect(tzPage.locator('header select.model-select').first()).toHaveValue('ch_v1');
    await expect(hintBanner).toBeHidden();

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
    await tzContext.close();
  });

  test('supports first-start example hint, reset undo banner, and Year/Month income toggle', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    // Gentle first-start hint appears while all incomes are 0
    const emptyHint = page.locator('.empty-start-hint');
    await expect(emptyHint).toBeVisible();
    await emptyHint.locator('button').first().click();

    const parentANet = page.locator('#parent-a-net');
    await expect(emptyHint).toBeHidden();
    await expect(parentANet).not.toHaveValue('0');
    const savedNet = await parentANet.inputValue();
    expect(Number(savedNet)).toBeGreaterThan(0);

    // Reset shows Undo action in status banner; clicking Undo restores the draft
    await page.locator('header button', { hasText: /Zurücksetzen|Reset/i }).click();
    await expect(parentANet).toHaveValue('0');
    const undoBtn = page.locator('.status-banner:not(.country-hint-banner) button.btn-sm').first();
    await expect(undoBtn).toBeVisible();
    await undoBtn.click();
    await expect(parentANet).toHaveValue(savedNet);

    // Switch income input mode to Month, enter 3000, switch back to Year -> 36000
    const periodToggle = page.locator('.panel-heading .segmented-toggle button');
    await periodToggle.nth(1).click();
    await parentANet.fill('3000');
    await parentANet.blur();
    await periodToggle.nth(0).click();
    await expect(parentANet).toHaveValue('36000');
    await expect(page.locator('.parent-card.parent-a .income-period-hint')).toBeVisible();

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('shows clipboard fallback input and invokes Web Share API when available', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.addInitScript(() => {
      const calls: Array<Record<string, unknown>> = [];
      (window as unknown as { __shareCalls: unknown[] }).__shareCalls = calls;
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: () => Promise.reject(new Error('Clipboard blocked')),
        },
      });
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: (data: Record<string, unknown>) => {
          calls.push(data);
          return Promise.resolve();
        },
      });
    });

    await page.goto('/');
    await page.locator('.empty-start-actions button[data-example="residenz"]').click();

    // Clipboard failure opens read-only fallback input with #s=z. link
    await page.locator('.share-bar button.btn-primary').click();
    const fallbackInput = page.locator('#share-fallback-input');
    await expect(fallbackInput).toBeVisible();
    const fallbackUrl = await fallbackInput.inputValue();
    expect(fallbackUrl).toContain('#s=z.');

    // Native share button triggers navigator.share with clean pseudonymized URL
    await page.locator('.share-bar button', { hasText: /Teilen…|Share…/i }).click();
    const calls = await page.evaluate(
      () => (window as unknown as { __shareCalls: Array<{ url?: string }> }).__shareCalls,
    );
    expect(calls.length).toBe(1);
    expect(calls[0].url).toContain('#s=z.');
    expect(calls[0].url).not.toContain('gross_net');

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('supports privacy-preserving hash short links (#ch/fr bookmark vs /new blank)', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/#ch/fr');

    await expect(page.locator('header select.model-select').first()).toHaveValue('ch_v1');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    const parentANet = page.locator('#parent-a-net');
    await expect(parentANet).toHaveValue('0');

    // Fill the draft, then revisit #ch/fr -> Variante 1 keeps filled CH draft (1 tab)
    await parentANet.fill('60000');
    await parentANet.blur();
    await page.evaluate(() => {
      window.location.hash = '#de';
    });
    await expect(page.locator('header select.model-select').first()).toHaveValue('de_v1');
    await page.evaluate(() => {
      window.location.hash = '#ch/fr';
    });
    await expect(page.locator('header select.model-select').first()).toHaveValue('ch_v1');
    await expect(parentANet).toHaveValue('60000');
    await expect(page.locator('.slots-tab-strip [role="tab"]')).toHaveCount(2);

    // #ch/fr/new opens a guaranteed blank CH draft without overwriting filled CH
    await page.evaluate(() => {
      window.location.hash = '#ch/fr/new';
    });
    await expect(parentANet).toHaveValue('0');
    await expect(page.locator('.slots-tab-strip [role="tab"]')).toHaveCount(2);

    // Repeat #ch/fr/new -> reuses existing blank CH slot (no duplicate spam)
    await page.evaluate(() => {
      window.location.hash = '#ch/fr/new';
    });
    await expect(parentANet).toHaveValue('0');
    await expect(page.locator('.slots-tab-strip [role="tab"]')).toHaveCount(2);

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('keeps per-slot Undo history isolated across hash short-link switches', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/#at');

    const parentANet = page.locator('#parent-a-net');
    await parentANet.fill('45000');
    await parentANet.blur();
    await expect(parentANet).toHaveValue('45000');

    // Open a new blank CH draft via #ch/fr/new and verify Ctrl+Z does not affect slot 1
    await page.evaluate(() => {
      window.location.hash = '#ch/fr/new';
    });
    await expect(page.locator('header select.model-select').first()).toHaveValue('ch_v1');
    await expect(parentANet).toHaveValue('0');
    await page.locator('header h1').first().click();
    await page.keyboard.press('Control+z');
    await expect(parentANet).toHaveValue('0');

    // Switch back to the first slot tab and verify its Undo returns 45000 -> 0
    await page.locator('.slots-tab-strip [role="tab"]').first().click();
    await expect(parentANet).toHaveValue('45000');
    await page.locator('header h1').first().click();
    await page.keyboard.press('Control+z');
    await expect(parentANet).toHaveValue('0');

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('notifies second open tab via BroadcastChannel when drafts update', async ({ context }) => {
    const page1 = await context.newPage();
    const page2 = await context.newPage();
    const e1 = trackErrors(page1);
    const e2 = trackErrors(page2);

    await page1.goto('/');
    await page2.goto('/');

    const net1 = page1.locator('#parent-a-net');
    await net1.fill('42000');
    await net1.blur();

    // Wait for debounced save + BroadcastChannel message on page 2
    const reloadBtn = page2.locator('.status-banner:not(.country-hint-banner) button.btn-primary');
    await expect(reloadBtn).toBeVisible();
    await reloadBtn.click();
    await expect(page2.locator('#parent-a-net')).toHaveValue('42000');

    expect(e1.pageErrors).toEqual([]);
    expect(e1.consoleErrors).toEqual([]);
    expect(e2.pageErrors).toEqual([]);
    expect(e2.consoleErrors).toEqual([]);
    await page1.close();
    await page2.close();
  });

  test('passes automated axe WCAG 2.1 A/AA scan (no critical/serious issues) in Light and Dark Mode', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/');

    const lightScan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    const lightSerious = lightScan.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(lightSerious, JSON.stringify(lightSerious, null, 2)).toEqual([]);

    await page.locator('header button[aria-pressed]').first().click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(250);
    const darkScan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    const darkSerious = darkScan.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(darkSerious, JSON.stringify(darkSerious, null, 2)).toEqual([]);

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('lazy-loads Wave 1–3 EU models (pl_v1/PLN, cz_v1/CZK, ee_v1/EUR) and new EU locale (#pl/pl) without leaking lang', async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto('/#pl/pl');

    await expect(page.locator('select.model-select').first()).toHaveValue('pl_v1');
    await expect(page.locator('select.lang-select')).toHaveValue('pl');
    await expect(page.locator('#parent-a-net')).toBeVisible();

    await page.locator('#parent-a-net').fill('120000');
    await page.locator('#parent-b-net').fill('60000');
    await page.locator('#parent-a-net').blur();

    await expect(page.locator('select.model-select').first()).toHaveValue('pl_v1');
    await expect(page.locator('main')).toContainText('Wynik');
    await expect(page.locator('main')).toContainText(/PLN|zł/);

    await page.locator('select.model-select').first().selectOption('cz_v1');
    await expect(page.locator('select.model-select').first()).toHaveValue('cz_v1');
    await expect(page.locator('main')).toContainText(/CZK|Kč/);

    await page.locator('select.model-select').first().selectOption('ee_v1');
    await expect(page.locator('select.model-select').first()).toHaveValue('ee_v1');
    await expect(page.locator('main')).toContainText(/EUR|€/);

    await expect(page.locator('.share-bar, .action-bar').first()).toBeVisible();
    await expect(page).toHaveURL(/#pl\/pl$/);

    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });
});
