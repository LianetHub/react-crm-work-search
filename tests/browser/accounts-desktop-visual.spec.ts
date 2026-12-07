import { expect, test } from '@playwright/test';

// Original desktop references; approved D45 mobile series has its own test.
for (const theme of ['light', 'dark'])
  test(`@visual accounts original desktop ${theme}`, async ({ page }, info) => {
    await page.addInitScript(
      (theme) => localStorage.setItem('crm-theme', theme),
      theme,
    );
    for (const state of [
      'list',
      'list-pagination',
      'new',
      'loading',
      'empty',
      'error',
      'invalid',
      'creating',
      'createerror',
      'success',
      'confirm',
    ]) {
      await page.goto(
        '/__dev/accounts-fixture?' +
          (state === 'list-pagination'
            ? 'state=list&pagination=1'
            : 'state=' + state),
      );
      await expect(page.locator('[data-accounts]')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(1586);
      if (state === 'invalid')
        await expect(page.getByLabel('Логин', { exact: true })).toHaveAttribute(
          'aria-invalid',
          'true',
        );
      if (state === 'creating') {
        await expect(
          page.getByRole('button', { name: 'Создать аккаунт', exact: true }),
        ).toBeDisabled();
        await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue(
          'demopassword',
        );
      }
      if (state === 'success') {
        await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue(
          'Скрыт после создания',
        );
        await expect(page.getByLabel('Логин', { exact: true })).toHaveAttribute(
          'readonly',
          '',
        );
      }
      if (state === 'confirm') {
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await page.keyboard.press('Tab');
        await expect(
          dialog.getByRole('button', { name: 'Проверить данные' }),
        ).toBeFocused();
        await page.keyboard.press('Shift+Tab');
        await expect(
          dialog.getByRole('button', { name: 'Создать администратора' }),
        ).toBeFocused();
        await page.evaluate(() => {
          (document.activeElement as HTMLElement)?.blur();
        });
      }
      await page.screenshot({
        path: info.outputPath(`desktop-${state}-${theme}.png`),
        animations: 'disabled',
      });
    }
  });
