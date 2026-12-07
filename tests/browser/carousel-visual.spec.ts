import { expect, test } from '@playwright/test';
for (const theme of ['light', 'dark'])
  for (const mobile of [false, true])
    test(`@visual carousel ${mobile ? 'mobile' : 'desktop'} ${theme}`, async ({
      page,
    }, info) => {
      if (mobile) await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      for (const state of mobile
        ? [
            'ready',
            'loading',
            'empty',
            'end',
            'error',
            'saving',
            'saveerror',
            'unsaved',
          ]
        : ['ready', 'loading', 'empty', 'end', 'error']) {
        await page.goto('/__dev/carousel-fixture?state=' + state);
        await expect(
          page.getByRole('heading', { name: 'Карусель кандидатов' }),
        ).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        if (state === 'unsaved')
          await page
            .getByRole('dialog')
            .evaluate((el) => (el as HTMLElement).blur());
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(mobile ? 390 : 1586);
        if (state === 'ready') {
          expect(await page.getByRole('article').boundingBox()).toMatchObject(
            mobile
              ? { x: 16, y: 306, width: 358, height: 782 }
              : { x: 294, y: 250, width: 760, height: 593 },
          );
          expect(
            await page
              .getByRole('complementary', { name: 'Работа с кандидатом' })
              .boundingBox(),
          ).toMatchObject(
            mobile
              ? { x: 16, y: 1108, width: 358, height: 521 }
              : { x: 1074, y: 250, width: 488, height: 593 },
          );
        }
        await page.screenshot({
          path: info.outputPath(
            `${mobile ? 'mobile' : 'desktop'}-${state}-${theme}.png`,
          ),
          animations: 'disabled',
          fullPage: state !== 'unsaved',
        });
      }
    });
