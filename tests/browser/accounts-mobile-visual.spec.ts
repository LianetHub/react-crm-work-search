import { expect, test } from '@playwright/test';
for (const theme of ['light', 'dark'])
  test(
    '@visual accounts approved D45 mobile ' + theme,
    async ({ page }, info) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      for (const state of [
        'list',
        'users',
        'admins',
        'loading',
        'error',
        'offline',
        'empty',
        'new',
        'admin',
        'invalid',
        'creating',
        'createerror',
        'success',
        'confirm',
        'unsaved',
        'copied',
        'copyerror',
      ]) {
        await page.goto('/__dev/accounts-fixture?state=' + state);
        await expect(page.locator('[data-accounts]')).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(390);
        if (state === 'creating') {
          await expect(
            page.getByRole('button', { name: 'Создаём…', exact: true }),
          ).toBeDisabled();
          await expect(
            page.getByRole('button', { name: 'Создаём…', exact: true }),
          ).toHaveAttribute('aria-busy', 'true');
        }
        if (state === 'success')
          await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue(
            'Скрыт после создания',
          );
        if (['confirm', 'unsaved'].includes(state))
          await expect(page.getByRole('dialog')).toBeVisible();
        await page.screenshot({
          path: info.outputPath('mobile-' + state + '-' + theme + '.png'),
          fullPage: !['confirm', 'unsaved'].includes(state),
          animations: 'disabled',
        });
      }
    },
  );
