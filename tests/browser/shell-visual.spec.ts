import { test, expect } from '@playwright/test';
for (const theme of ['light', 'dark'])
  test('@visual shell and errors ' + theme, async ({ page }, info) => {
    await page.addInitScript((theme) => {
      localStorage.setItem('crm-theme', theme);
      localStorage.setItem('crm-sidebar', 'expanded');
    }, theme);
    for (const role of ['client', 'admin']) {
      await page.goto('/__dev/shell?role=' + role);
      await page.evaluate(() => document.fonts.ready);
      await page.locator('[data-shell-sidebar]').screenshot({
        path: info.outputPath('sidebar-' + role + '-' + theme + '.png'),
      });
      await page.locator('[data-shell-topbar]').screenshot({
        path: info.outputPath('topbar-' + role + '-' + theme + '.png'),
      });
      await page.getByRole('button', { name: 'Свернуть меню' }).click();
      await page.locator('h1').click();
      await page.locator('[data-shell-sidebar]').screenshot({
        path: info.outputPath('collapsed-' + role + '-' + theme + '.png'),
      });
      await page.getByRole('button', { name: 'Развернуть меню' }).click();
    }
    for (const code of [403, 404, 500]) {
      await page.goto('/__dev/shell?error=' + code);
      await expect(page.locator('[data-error-body]')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: info.outputPath(code + '-' + theme + '.png'),
      });
    }
    await page.setViewportSize({ width: 390, height: 844 });
    for (const role of ['client', 'admin']) {
      await page.goto('/__dev/shell?role=' + role);
      await page.evaluate(() => document.fonts.ready);
      await page.getByRole('button', { name: 'Меню', exact: true }).click();
      await page
        .getByRole('dialog')
        .getByText(role === 'client' ? 'Алексей' : 'Администратор', {
          exact: true,
        })
        .click();
      expect(
        (
          await page
            .getByRole('dialog')
            .getByText(role === 'client' ? 'Алексей' : 'Администратор', {
              exact: true,
            })
            .boundingBox()
        )?.y,
      ).toBe(640);
      expect(
        (
          await page
            .getByRole('dialog')
            .getByRole('link', { name: 'Помощь' })
            .boundingBox()
        )?.y,
      ).toBe(704);
      await page.locator('[data-shell-sidebar]').screenshot({
        path: info.outputPath('mobile-' + role + '-' + theme + '.png'),
      });
    }
    for (const code of [403, 404, 500]) {
      await page.goto('/__dev/shell?error=' + code);
      await expect(page.locator('[data-error-body]')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(await page.locator('[data-error-body]').boundingBox()).toEqual({
        x: 16,
        y: 170,
        width: 358,
        height: code === 403 ? 438 : code === 404 ? 404 : 498,
      });
      await page.screenshot({
        path: info.outputPath('mobile-' + code + '-' + theme + '.png'),
      });
    }
  });
test('shell and error adapt without horizontal overflow', async ({ page }) => {
  for (const width of [360, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of [
      '/__dev/shell?role=admin',
      '/__dev/shell?role=client',
      '/__dev/shell?error=500',
    ]) {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  }
});
