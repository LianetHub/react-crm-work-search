import { test, expect, type Locator } from '@playwright/test';

async function expectTrailingArrow(button: Locator) {
  await expect(button).toBeVisible();
  await expect(button.locator('svg')).toHaveCount(1);
  const label = button.locator('[class*="button__label"]');
  await expect(label).toBeVisible();
  await expect
    .poll(async () => {
      const text = (await label.boundingBox())!,
        icon = (await button.locator('svg').boundingBox())!;
      return icon.x - text.x - text.width;
    })
    .toBeGreaterThanOrEqual(4);
}

for (const theme of ['light', 'dark'])
  for (const width of [390, 1586])
    test(`forward arrows follow labels throughout the app ${theme} ${width}`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 992 });
      await page.addInitScript((theme) => {
        localStorage.setItem('crm-theme', theme);
        sessionStorage.setItem(
          'crm-demo-session',
          location.pathname.startsWith('/app/') ? 'client' : 'admin',
        );
      }, theme);
      await page.goto('/admin/resumes');
      await expect(
        page.getByRole('heading', { name: 'Обработка резюме', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Следующие', exact: true }),
      ).toHaveCount(0);
      // The demo queue fits on one page; inspect the arrow on a multi-page fixture.
      await page.goto('/__dev/queue-fixture');
      await expectTrailingArrow(
        page.getByRole('button', { name: 'Следующие', exact: true }),
      );
      await page.screenshot({
        path: info.outputPath('queue.png'),
        fullPage: true,
        animations: 'disabled',
      });
      await page.goto('/admin/resumes/101');
      await expectTrailingArrow(
        page.getByRole('button', { name: 'Пропустить', exact: true }),
      );
      for (const state of ['automatic', 'conflict']) {
        await page.goto('/__dev/moderation-fixture?state=' + state);
        const next = page.getByRole('button', {
          name: 'К следующему резюме',
          exact: true,
        });
        await expectTrailingArrow(next);
        await expect(next.locator('[data-refresh-icon]')).toHaveCount(0);
      }
      await page.screenshot({
        path: info.outputPath('processed.png'),
        fullPage: true,
        animations: 'disabled',
      });
      await page.goto('/admin/activity');
      await expectTrailingArrow(
        page.getByRole('button', { name: 'Следующие события', exact: true }),
      );
      await page.getByRole('button', { name: 'Выбрать период' }).click();
      const month = page.getByRole('button', { name: /Следующий месяц/ });
      expect(
        await month.evaluate((el) =>
          el.lastElementChild?.tagName.toLowerCase(),
        ),
      ).toBe('svg');
      await page.goto('/app/candidates?view=carousel');
      await expectTrailingArrow(
        page.getByRole('button', { name: 'Следующий', exact: true }),
      );
      if (width === 390) {
        await page.goto('/app/candidates');
        await expectTrailingArrow(
          page.getByRole('button', { name: 'Следующие', exact: true }),
        );
      }
    });
