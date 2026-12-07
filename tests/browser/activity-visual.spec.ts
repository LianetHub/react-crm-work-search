import { expect, test } from '@playwright/test';
for (const theme of ['light', 'dark'])
  for (const mobile of [false, true])
    test(
      '@visual activity ' + (mobile ? 'mobile' : 'desktop') + ' ' + theme,
      async ({ page }, info) => {
        await page.setViewportSize({
          width: mobile ? 390 : 1586,
          height: mobile ? 844 : 992,
        });
        await page.addInitScript(
          (theme) => localStorage.setItem('crm-theme', theme),
          theme,
        );
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        for (const state of mobile
          ? [
              'ready',
              'filtered',
              'loading',
              'empty',
              'error',
              'offline',
              'calendar',
              'employees',
              'actions',
              'delivery-error',
              'delivery-unknown',
              'delivery-delivered',
            ]
          : [
              'ready',
              'loading',
              'empty',
              'error',
              'delivery',
              'calendar',
              'delivery-unknown',
              'delivery-delivered',
              'delivery-error',
            ]) {
          await page.goto('/__dev/activity-fixture?state=' + state);
          await expect(page.locator('[data-activity]')).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
          ).toBe(mobile ? 390 : 1586);
          await page.screenshot({
            path: info.outputPath(
              (mobile ? 'mobile' : 'desktop') +
                '-' +
                state +
                '-' +
                theme +
                '.png',
            ),
            fullPage: true,
            animations: 'disabled',
          });
        }
        expect(errors).toEqual([]);
      },
    );
