import { test, expect } from '@playwright/test';

for (const role of ['client', 'admin'])
  test(`${role} header stays at the viewport edge and mobile menu covers it`, async ({
    page,
  }) => {
    await page.addInitScript(
      (role) => sessionStorage.setItem('crm-demo-session', role),
      role,
    );
    const path = role === 'client' ? '/app/candidates' : '/admin/activity';
    for (const width of [390, 1586])
      for (const theme of ['light', 'dark']) {
        await page.setViewportSize({ width, height: 700 });
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await page.evaluate(
          (theme) => (document.documentElement.dataset.theme = theme),
          theme,
        );
        const header = page.locator('header').first();
        await expect(header).toHaveCSS('position', 'sticky');
        await page.evaluate(() =>
          window.scrollTo(0, document.documentElement.scrollHeight),
        );
        await expect
          .poll(() => page.evaluate(() => window.scrollY))
          .toBeGreaterThan(0);
        expect(Math.abs((await header.boundingBox())!.y)).toBeLessThan(1);
        if (width === 390) {
          await header
            .getByRole('button', { name: 'Меню', exact: true })
            .click();
          const menu = page.getByRole('dialog', { name: 'Меню кабинета' });
          await expect(menu).toBeVisible();
          await page.keyboard.press('Escape');
          await expect(menu).toHaveCount(0);
        }
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
  });

test('preview has equal padding and textarea resize snaps to the four-pixel grid', async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
  await page.goto('/app/candidates');
  const preview = page.locator('[data-candidate-preview]');
  await expect(preview).toBeVisible();
  for (const side of ['top', 'right', 'bottom', 'left'])
    await expect(preview).toHaveCSS(`padding-${side}`, '24px');
  const table = page.locator('[data-candidate-table]');
  expect(
    await table
      .locator('section')
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
  const resize = preview.getByRole('button', {
    name: 'Изменить высоту заметки',
  });
  await resize.scrollIntoViewIfNeeded();
  const box = (await resize.boundingBox())!;
  await page.mouse.move(box.x + 8, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(box.x + 8, box.y + 45);
  await page.mouse.up();
  const height = await preview
    .getByRole('textbox')
    .evaluate((el) => el.getBoundingClientRect().height);
  expect(height % 4).toBe(0);
  const theme = page.getByRole('switch', { name: /тем/ });
  if (await theme.count()) {
    await theme.click();
    await theme.click();
  }
});
