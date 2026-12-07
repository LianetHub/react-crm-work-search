import { expect, test } from '@playwright/test';
for (const theme of ['light', 'dark'])
  test(`@visual subscriptions desktop ${theme}`, async ({ page }, info) => {
    await page.addInitScript(
      (theme) => localStorage.setItem('crm-theme', theme),
      theme,
    );
    for (const state of [
      'ready',
      'history',
      'loading',
      'error',
      'none',
      'expired',
      'access',
    ]) {
      await page.goto('/__dev/subscriptions-fixture?state=' + state);
      await expect(
        page.getByRole('heading', {
          name: state === 'access' ? 'Доступ по подписке' : 'Мои подписки',
          exact: true,
        }),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(1586);
      if (state === 'history')
        await expect(
          page.getByRole('button', {
            name: 'Открыть сохранённую базу',
            exact: true,
          }),
        ).toBeVisible();
      await page.screenshot({
        path: info.outputPath(`desktop-${state}-${theme}.png`),
        animations: 'disabled',
      });
    }
  });

for (const theme of ['light', 'dark'])
  test('@visual subscriptions mobile ' + theme, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(
      (theme) => localStorage.setItem('crm-theme', theme),
      theme,
    );
    for (const state of [
      'ready',
      'active',
      'one',
      'history',
      'historyall',
      'none',
      'expired',
      'loading',
      'error',
      'unavailable',
      'access',
    ]) {
      await page.goto('/__dev/subscriptions-fixture?state=' + state);
      await expect(
        page.getByRole('heading', {
          name: state === 'access' ? 'Доступ по подписке' : 'Мои подписки',
          exact: true,
        }),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(390);
      await page.screenshot({
        path: info.outputPath('mobile-' + state + '-' + theme + '.png'),
        animations: 'disabled',
        fullPage: true,
      });
    }
  });
