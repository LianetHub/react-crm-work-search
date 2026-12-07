import { expect, test } from '@playwright/test';
const states = [
  'ready',
  'loading',
  'empty',
  'noresults',
  'error',
  'offline',
  'seen',
];
for (const theme of ['light', 'dark'])
  for (const mobile of [false, true])
    test(`@visual candidates ${mobile ? 'mobile' : 'desktop'} ${theme}`, async ({
      page,
    }, info) => {
      if (mobile) await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      for (const state of states) {
        await page.goto('/__dev/candidates-fixture?state=' + state);
        await expect(
          page.getByRole('heading', { name: /Кандидаты/ }),
        ).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({
          path: info.outputPath(
            `${mobile ? 'mobile' : 'desktop'}-${state}-${theme}.png`,
          ),
          fullPage: mobile,
          animations: 'disabled',
        });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(mobile ? 390 : 1586);
        if (state === 'ready') {
          expect(
            await page.locator('[data-candidate-row]').first().boundingBox(),
          ).toMatchObject(
            mobile
              ? { x: 16, y: 190, width: 358, height: 161 }
              : { x: 302, y: 446, width: 658, height: 88 },
          );
          if (mobile) {
            await page
              .getByRole('button', { name: 'Фильтры', exact: true })
              .click();
            await expect(page.getByRole('dialog')).toBeVisible();
            await page.screenshot({
              path: info.outputPath(`mobile-filters-${theme}.png`),
              animations: 'disabled',
            });
          } else {
            expect(
              await page.locator('[data-candidate-table]').boundingBox(),
            ).toMatchObject({
              x: 294,
              y: 380,
              width: 674,
              height: 602,
            });
            const preview = page.getByRole('complementary', {
              name: 'Превью кандидата',
            });
            expect(await preview.boundingBox()).toMatchObject({
              x: 988,
              y: 380,
              width: 570,
              height: 602,
            });
            expect(
              await preview
                .getByRole('button', { name: 'Telegram', exact: true })
                .boundingBox(),
            ).toMatchObject({ x: 1012, y: 934, width: 166, height: 42 });
            await page
              .getByRole('combobox', { name: 'Город', exact: true })
              .click();
            expect(
              await page.getByRole('listbox', { name: 'Город' }).boundingBox(),
            ).toMatchObject({
              x: 1298,
              y: 240,
              width: 260,
              height: 254,
            });
            await page.getByRole('listbox', { name: 'Город' }).screenshot({
              path: info.outputPath(`city-menu-${theme}.png`),
              animations: 'disabled',
            });
          }
        }
      }
    });
