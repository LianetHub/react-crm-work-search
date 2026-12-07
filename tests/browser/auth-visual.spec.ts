import { expect, test } from '@playwright/test';
const states = [
  'default',
  'loading',
  'credentials',
  'invalid',
  'server',
  'expired',
];
for (const theme of ['light', 'dark'])
  test('@visual login desktop ' + theme, async ({ page }, info) => {
    await page.addInitScript(
      (theme) => localStorage.setItem('crm-theme', theme),
      theme,
    );
    for (const state of states) {
      await page.goto('/__dev/login?state=' + state);
      await expect(
        page.getByRole('heading', { name: 'Войдите в рабочий кабинет' }),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const height =
        state === 'invalid'
          ? 620
          : ['credentials', 'server', 'expired'].includes(state)
            ? 635
            : 568;
      expect(await page.locator('[data-login-panel]').boundingBox()).toEqual({
        x: 533,
        y: (992 - height) / 2,
        width: 520,
        height,
      });
      await page.screenshot({
        path: info.outputPath(state + '-' + theme + '.png'),
        animations: 'disabled',
      });
    }
  });

for (const theme of ['light', 'dark'])
  test('@visual login mobile ' + theme, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(
      (theme) => localStorage.setItem('crm-theme', theme),
      theme,
    );
    for (const state of states) {
      await page.goto('/__dev/login?state=' + state);
      await expect(
        page.getByRole('heading', { name: 'Войдите в рабочий кабинет' }),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const height =
        state === 'invalid'
          ? 616
          : state === 'credentials'
            ? 629
            : ['server', 'expired'].includes(state)
              ? 650
              : 564;
      expect(await page.locator('[data-login-panel]').boundingBox()).toEqual({
        x: 16,
        y: 40,
        width: 358,
        height,
      });
      expect(
        await page.getByLabel('Логин', { exact: true }).boundingBox(),
      ).toMatchObject({
        x: 41,
        width: 310,
        height: 48,
      });
      await page.screenshot({
        path: info.outputPath('mobile-' + state + '-' + theme + '.png'),
        animations: 'disabled',
      });
    }
  });

test('login remains reachable at narrow widths and with an on-screen keyboard', async ({
  page,
}) => {
  for (const width of [360, 390, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 400 });
    await page.goto('/login?reason=expired');
    await expect(
      page.getByRole('heading', { name: 'Войдите в рабочий кабинет' }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.getByLabel('Логин', { exact: true }).fill('client');
    await page.getByLabel('Пароль', { exact: true }).fill('demo');
    const submit = page.getByRole('button', { name: 'Войти снова' });
    await submit.scrollIntoViewIfNeeded();
    await expect(submit).toBeInViewport();
    await page.getByLabel('Пароль', { exact: true }).press('Enter');
    await expect(page).toHaveURL(
      /\/app\/candidates(?:\?source=all&selected=1)?$/,
    );
    await page.evaluate(() => sessionStorage.removeItem('crm-demo-session'));
  }
});
