import { expect, test } from '@playwright/test';
for (const size of ['desktop', 'mobile'])
  for (const theme of ['light', 'dark'])
    test('@visual autoload ' + size + ' ' + theme, async ({ page }, info) => {
      const mobile = size === 'mobile';
      if (mobile) await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      for (const state of [
        'ready',
        'loading',
        'error',
        'offline',
        'empty',
        'invalid',
        'duplicate',
        'saving',
        'saveerror',
        'partial',
        'success',
        'delete',
        'deleting',
        'deleteerror',
        'search',
        'search-empty',
        'search-error',
        'adding',
        'adderror',
        'unsaved',
      ]) {
        await page.goto('/__dev/autoload-fixture?state=' + state);
        await expect(page.locator('[data-autoload]')).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(mobile ? 390 : 1586);
        await page.screenshot({
          path: info.outputPath(size + '-' + state + '-' + theme + '.png'),
          animations: 'disabled',
          fullPage:
            mobile &&
            !['delete', 'deleting', 'deleteerror', 'unsaved'].includes(state),
        });
      }
    });
