import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';

for (const theme of ['light', 'dark']) {
  for (const width of [390, 1440]) {
    test(`account creation without API / ${theme} / ${width}`, async ({
      page,
    }, info) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      await login(page, 'admin');
      const writes: string[] = [];
      page.on('request', (request) => {
        if (
          request.url().includes('/api/v1/admin/') &&
          request.method() !== 'GET'
        ) {
          writes.push(new URL(request.url()).pathname);
        }
      });
      await page.goto('/admin/accounts');
      const retry = page.getByRole('button', {
        name: 'Повторить загрузку',
        exact: true,
      });
      await expect(retry).toBeVisible();
      await retry.click();
      await expect(
        page.getByText('Не удалось загрузить аккаунты', {
          exact: true,
        }),
      ).toBeVisible();
      await page
        .getByRole('button', { name: 'Администраторы', exact: true })
        .click();
      await expect(retry).toBeVisible();
      await page
        .getByRole('button', { name: 'Пользователи', exact: true })
        .click();
      await expect(retry).toBeVisible();
      await page
        .getByRole('button', { name: 'Создать аккаунт', exact: true })
        .click();
      await expect(page).toHaveURL(/\/admin\/accounts\/new$/);
      await expect(retry).toHaveCount(0);
      const notices = page.getByRole('region', {
        name: 'Уведомления действий',
      });
      await expect(notices).toHaveCount(0);
      const name = page.getByLabel('Имя', { exact: true });
      const username = page.getByLabel('Логин', { exact: true });
      const password = page.getByLabel('Пароль', { exact: true });
      await expect(name).toBeVisible();
      await expect(username).toBeVisible();
      await expect(password).toHaveAttribute('type', 'password');
      await expect(
        page.getByText('Назначается автоматически', { exact: true }),
      ).toBeVisible();
      await page
        .getByRole('button', { name: 'Администратор', exact: true })
        .click();
      await name.fill('Проверка формы');
      await username.fill('form_test_admin');
      await password.fill('Test-only-no-real-account');
      await page
        .getByRole('button', { name: 'Создать аккаунт', exact: true })
        .click();
      const dialog = page.getByRole('dialog', {
        name: 'Создать аккаунт администратора?',
      });
      await expect(dialog).toBeVisible();
      await expect(notices).toHaveCount(0);
      await dialog
        .getByRole('button', { name: 'Создать администратора', exact: true })
        .click();
      await expect(notices).toContainText('Аккаунт не создан');
      await expect(notices).toContainText(
        'Создание аккаунтов пока недоступно. Попробуйте позже.',
      );
      await expect(
        page.getByText('Создаём аккаунт', { exact: true }),
      ).toHaveCount(0);
      await expect(name).toHaveValue('Проверка формы');
      await expect(username).toHaveValue('form_test_admin');
      await expect(
        page.getByRole('button', { name: 'Администратор', exact: true }),
      ).toHaveAttribute('aria-pressed', 'true');
      await expect(name).toBeEditable();
      await expect(password).toBeEditable();
      await expect(
        page.getByRole('button', { name: 'Повторить создание', exact: true }),
      ).toBeEnabled();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      await page
        .getByRole('heading', { name: 'Создание аккаунта', exact: true })
        .scrollIntoViewIfNeeded();
      await page.screenshot({
        path: info.outputPath('account-form.png'),
        fullPage: true,
      });
      await page
        .getByRole('button', { name: 'Пользователь', exact: true })
        .click();
      await expect(notices).toHaveCount(0);
      await page
        .getByRole('button', { name: 'Создать аккаунт', exact: true })
        .click();
      await expect(dialog).toHaveCount(0);
      await expect(notices).toContainText(
        'Создание аккаунтов пока недоступно. Попробуйте позже.',
      );
      expect(writes).toEqual([]);
    });
  }
}
