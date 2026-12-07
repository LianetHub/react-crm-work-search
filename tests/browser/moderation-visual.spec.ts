import { expect, test } from '@playwright/test';
for (const size of ['desktop', 'mobile'])
  for (const theme of ['light', 'dark'])
    test(`@visual moderation ${size} ${theme}`, async ({ page }, info) => {
      const mobile = size === 'mobile';
      if (mobile) await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      for (const state of [
        'ready',
        'skipped',
        'loading',
        'error',
        'conflict',
        'offline',
        'automatic',
        'invalid',
        'saving',
        'saveerror',
        'confirm',
        'rejecting',
        'rejecterror',
      ]) {
        await page.goto('/__dev/moderation-fixture?state=' + state);
        await expect(
          page.getByRole('heading', { name: 'Модерация резюме', exact: true }),
        ).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(mobile ? 390 : 1586);
        await page.screenshot({
          path: info.outputPath(`${size}-${state}-${theme}.png`),
          animations: 'disabled',
          fullPage:
            mobile && !['confirm', 'rejecting', 'rejecterror'].includes(state),
        });
      }
    });
