import { inflateRawSync } from 'node:zlib';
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

    const exampleSelect = page.locator('.slots-actions select');
    await exampleSelect.selectOption('residenz');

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

    await page.locator('.slots-actions select').selectOption('residenz');

    const modelSelect = page.locator('header select.model-select').first();
    await modelSelect.selectOption('at_v1');
    await expect(page.locator('header .badge-model')).toContainText('at_v1');

    // Switch child age input to birth date mode and enter a year right before tier 6
    const scenarioYear = Number(await page.locator('#scenario-year').inputValue());
    const birthModeBtn = page.locator('button', { hasText: /Geburtsdatum|Birth date/i }).first();
    await birthModeBtn.click();
    await page.locator('#child-birth-year').fill(String(scenarioYear - 5));
    await page.locator('#child-birth-year').blur();

    await expect(page.locator('.direct-child-notice', { hasText: /6/ }).first()).toBeVisible();

    // Switch to lazy-loaded es_v1 model
    await modelSelect.selectOption('es_v1');
    await expect(page.locator('header .badge-model')).toContainText('es_v1');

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

    await page.locator('.slots-actions select').selectOption('residenz');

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

    const parentACalcBtn = page.locator('.parent-card.parent-a .btn-inline-calc');
    await parentACalcBtn.click();
    await expect(page.locator('.gross-net-modal')).toBeVisible();

    const firstAmt = page.locator('.gross-net-modal input[id^="gn-amt-"]').first();
    await firstAmt.fill('3500');
    await firstAmt.blur();

    await page.locator('.gross-net-apply-actions button.btn-primary').click();
    await expect(page.locator('.gross-net-modal')).toBeHidden();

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
});
