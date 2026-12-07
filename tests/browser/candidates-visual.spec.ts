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
        ).toBeLessThanOrEqual(mobile ? 390 : 1586);
        if (state === 'ready') {
          const roundBox = (box: {
            x: number;
            y: number;
            width: number;
            height: number;
          }) => ({
            x: Math.round(box.x),
            y: Math.round(box.y),
            width: Math.round(box.width),
            height: Math.round(box.height),
          });
          expect(
            roundBox(
              (await page
                .locator('[data-candidate-row]')
                .first()
                .boundingBox())!,
            ),
          ).toMatchObject(
            mobile
              ? { x: 16, y: 192, width: 358, height: 190 }
              : { x: 305, y: 475, width: 650, height: 92 },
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
              roundBox(
                (await page.locator('[data-candidate-table]').boundingBox())!,
              ),
            ).toMatchObject({
              x: 296,
              y: 410,
              width: 668,
              height: 627,
            });
            const preview = page.getByRole('complementary', {
              name: 'Превью кандидата',
            });
            expect(roundBox((await preview.boundingBox())!)).toMatchObject({
              x: 984,
              y: 410,
              width: 566,
              height: 686,
            });
            expect(
              roundBox(
                (await preview
                  .getByRole('button', { name: 'Telegram', exact: true })
                  .boundingBox())!,
              ),
            ).toMatchObject({ x: 1009, y: 1027, width: 164, height: 44 });
            await page
              .getByRole('combobox', { name: 'Город', exact: true })
              .click();
            expect(
              roundBox(
                (await page
                  .getByRole('listbox', { name: 'Город' })
                  .boundingBox())!,
              ),
            ).toMatchObject({
              x: 1290,
              y: 256,
              width: 260,
              height: 264,
            });
            await page.getByRole('listbox', { name: 'Город' }).screenshot({
              path: info.outputPath(`city-menu-${theme}.png`),
              animations: 'disabled',
            });
          }
        }
      }
    });
