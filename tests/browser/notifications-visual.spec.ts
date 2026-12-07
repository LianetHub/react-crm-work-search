import { expect, test } from '@playwright/test';
for (const theme of ['light', 'dark'])
  test(`@visual notifications desktop ${theme}`, async ({ page }, info) => {
    await page.addInitScript(
      (theme) => localStorage.setItem('crm-theme', theme),
      theme,
    );
    for (const state of ['ready', 'loading', 'empty', 'read', 'error']) {
      await page.goto('/__dev/notifications-fixture?state=' + state);
      await expect(
        page.getByRole('heading', { name: 'Уведомления', exact: true }),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(1586);
      if (state === 'ready')
        expect(
          await page.locator('[data-notifications-feed]').boundingBox(),
        ).toMatchObject({
          x: 294,
          y: 250,
          width: 1268,
          height: 572,
        });
      await page.screenshot({
        path: info.outputPath(`desktop-${state}-${theme}.png`),
        animations: 'disabled',
      });
    }
  });

for (const theme of ['light', 'dark'])
  test(`@visual notifications mobile ${theme}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(
      (theme) => localStorage.setItem('crm-theme', theme),
      theme,
    );
    for (const state of [
      'ready',
      'unread',
      'loading',
      'empty',
      'read',
      'error',
      'pending',
      'partial',
    ]) {
      await page.goto('/__dev/notifications-fixture?state=' + state);
      await expect(
        page.getByRole('heading', { name: 'Уведомления', exact: true }),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(390);
      await page.screenshot({
        path: info.outputPath(`mobile-${state}-${theme}.png`),
        fullPage: true,
        animations: 'disabled',
      });
    }
  });
