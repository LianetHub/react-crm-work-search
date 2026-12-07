import { expect, test } from '@playwright/test';
for (const theme of ['light', 'dark'])
  for (const mobile of [false, true])
    test(
      '@visual statistics ' + (mobile ? 'mobile' : 'desktop') + ' ' + theme,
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
              'all',
              'work',
              'robotaua',
              'loading',
              'empty',
              'error',
              'offline',
              'calendar',
              'invaliddate',
              'futuredate',
            ]
          : ['all', 'calendar', 'empty', 'loading', 'error']) {
          await page.goto('/__dev/statistics-fixture?state=' + state);
          await expect(page.locator('[data-statistics]')).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          if (['invaliddate', 'futuredate'].includes(state)) {
            await page
              .getByRole('textbox', { name: 'Дата', exact: true })
              .fill(state === 'invaliddate' ? '32.12.2026' : '31.12.2026');
            await page
              .getByRole('textbox', { name: 'Дата', exact: true })
              .press('Tab');
            await expect(page.getByRole('alert')).toBeVisible();
            await page.evaluate(() => {
              (document.activeElement as HTMLElement)?.blur();
            });
          }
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
