import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';

test('settings show unsupported Telegram integration without a connected bot', async ({
  page,
}) => {
  await login(page, 'admin');
  await page.goto('/admin/settings/telegram');
  await expect(
    page.getByText('Настройки Telegram ещё не поддержаны API.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Бот подключён', exact: true }),
  ).toHaveCount(0);
});
