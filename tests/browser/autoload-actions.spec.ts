import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';

for (const theme of ['light', 'dark']) {
  for (const width of [390, 1440]) {
    test(`autoload unsaved actions / ${theme} / ${width}`, async ({
      page,
    }, info) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      await login(page, 'admin');
      await page.goto('/admin/settings/autoload');
      const actions = page.getByRole('group', {
        name: 'Несохранённые настройки',
      });
      await expect(actions).toHaveCount(0);
      const age = page
        .getByRole('textbox', { name: /Work.ua От, лет/ })
        .first();
      await expect(age).toBeVisible({ timeout: 45000 });
      await expect(page.getByText(/Возраст и включение/)).toHaveCount(0);
      const original = await age.inputValue();
      const changed = original === '21' ? '22' : '21';
      await page.getByLabel('Город', { exact: true }).fill('Нет такого города');
      await expect(actions).toHaveCount(0);
      await page.getByLabel('Город', { exact: true }).fill('');
      await age.fill(changed);
      await expect(actions).toBeVisible();
      await expect(actions).toHaveCSS('position', 'fixed');
      expect(
        await actions.evaluate((el) => getComputedStyle(el).backgroundImage),
      ).toContain('linear-gradient');
      const before = (await actions.boundingBox())!;
      await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
      );
      const after = (await actions.boundingBox())!;
      expect(after.y).toBeCloseTo(before.y, 0);
      expect(after.y + after.height).toBeCloseTo(900, 0);
      expect(after.x).toBe(width === 390 ? 0 : 272);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: info.outputPath('unsaved-actions.png'),
        fullPage: false,
      });
      await actions.getByRole('button', { name: 'Сбросить изменения' }).click();
      await expect(actions).toHaveCount(0);
      await expect(age).toHaveValue(original);
      await age.fill(changed);
      await expect(actions).toBeVisible();
      await age.fill(original);
      await expect(actions).toHaveCount(0);
      const toggle = page.getByRole('switch', { name: /Work.ua/ }).first();
      await toggle.click();
      await expect(actions).toBeVisible();
      await toggle.click();
      await expect(actions).toHaveCount(0);
    });
  }
}
