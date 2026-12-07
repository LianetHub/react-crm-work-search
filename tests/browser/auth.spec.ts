import { expect, test } from '@playwright/test';

test('required fields, invalid credentials and safe next keep user input', async ({
  page,
}) => {
  await page.goto('/login?next=https%3A%2F%2Fevil.example');
  await page
    .getByRole('button', { name: 'Войти в кабинет', exact: true })
    .click();
  await expect(page.getByText('Введите логин', { exact: true })).toBeVisible();
  await expect(page.getByText('Введите пароль', { exact: true })).toBeVisible();
  await page.getByLabel('Логин', { exact: true }).fill('client');
  await page.getByLabel('Пароль', { exact: true }).fill('wrong');
  await page.getByLabel('Пароль', { exact: true }).press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Неверный логин или пароль');
  await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue('wrong');
  await page.getByLabel('Пароль', { exact: true }).fill('demo');
  await page.getByLabel('Пароль', { exact: true }).press('Enter');
  await expect(page).toHaveURL(
    /\/app\/candidates(?:\?source=all&selected=1)?$/,
  );
  await page.reload();
  await expect(page.locator('[data-shell-topbar]')).toBeVisible();
});

test('pending prevents duplicate login and preserves fields through theme change', async ({
  page,
}) => {
  await page.goto('/__dev/auth?next=/app/candidates?source=work');
  await page.getByLabel('Сценарий входа').selectOption('loading');
  await page.getByLabel('Логин', { exact: true }).fill('client');
  await page.getByLabel('Пароль', { exact: true }).fill('demo');
  await page
    .getByRole('button', { name: 'Войти в кабинет', exact: true })
    .dblclick();
  await expect(
    page.getByRole('button', { name: 'Войти в кабинет', exact: true }),
  ).toBeDisabled();
  await expect(page.getByLabel('Логин', { exact: true })).toHaveValue('client');
  await page.getByRole('button', { name: 'Сменить тему' }).click();
  await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue('demo');
  await page.getByRole('button', { name: 'Завершить ожидание' }).click();
  await expect(page).toHaveURL(
    /\/app\/candidates\?source=work(?:&selected=1)?$/,
  );
});

test('server error retries without losing data, then logout clears account cache', async ({
  page,
}) => {
  await page.goto('/__dev/auth');
  await page.getByLabel('Сценарий входа').selectOption('error');
  await page.getByLabel('Логин', { exact: true }).fill('admin');
  await page.getByLabel('Пароль', { exact: true }).fill('demo');
  await page
    .getByRole('button', { name: 'Войти в кабинет', exact: true })
    .click();
  await expect(page.getByRole('alert')).toHaveText(
    'Сервис временно недоступен. Повторите попытку.',
  );
  await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue('demo');
  await page.getByLabel('Сценарий входа').selectOption('success');
  await page.getByRole('button', { name: 'Повторить вход' }).click();
  await expect(page).toHaveURL(/\/admin\/resumes$/);
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel('Логин', { exact: true }).fill('client');
  await page.getByLabel('Пароль', { exact: true }).fill('demo');
  await page
    .getByRole('button', { name: 'Войти в кабинет', exact: true })
    .click();
  await expect(page.locator('[data-shell-topbar]')).toContainText(
    'Демо клиент',
  );
  await expect(page.locator('[data-shell-topbar]')).not.toContainText(
    'Демо администратор',
  );
});

test('expiry keeps safe destination, clears password and displays the expired state', async ({
  page,
}) => {
  await page.goto('/login?reason=expired&next=%2Fadmin%2Faccounts');
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByRole('status'),
  ).toHaveText('Войдите снова, чтобы продолжить работу.');
  await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue('');
  await page.getByLabel('Логин', { exact: true }).fill('admin');
  await page.getByLabel('Пароль', { exact: true }).fill('demo');
  await page.getByRole('button', { name: 'Войти снова' }).click();
  await expect(page).toHaveURL(/\/admin\/accounts$/);
});

test('expiry and account changes actually clear private query data', async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
  await page.goto('/__dev/auth');
  await expect(page.getByLabel('Профиль сессии')).toHaveText('client');
  await page.getByRole('button', { name: 'Заполнить проверочный кэш' }).click();
  await expect(page.getByLabel('Проверочный кэш')).toHaveText('личные данные');
  await page.getByRole('button', { name: 'Сменить аккаунт на admin' }).click();
  await expect(page.getByLabel('Профиль сессии')).toHaveText('admin');
  await expect(page.getByLabel('Проверочный кэш')).toHaveText('пусто');
  await page.getByRole('button', { name: 'Заполнить проверочный кэш' }).click();
  await page.getByRole('button', { name: 'Сбросить сессию' }).click();
  await expect(page.getByLabel('Профиль сессии')).toHaveText('нет');
  await expect(page.getByLabel('Проверочный кэш')).toHaveText('пусто');
  await page.getByRole('button', { name: 'Сменить аккаунт на admin' }).click();
  await page.getByRole('button', { name: 'Заполнить проверочный кэш' }).click();
  await page.getByRole('button', { name: 'Завершить сессию' }).click();
  await expect(page.getByLabel('Профиль сессии')).toHaveText('нет');
  await expect(page.getByLabel('Проверочный кэш')).toHaveText('пусто');
  expect(
    await page.evaluate(() => sessionStorage.getItem('crm-demo-session')),
  ).toBeNull();
  await page.getByRole('link', { name: 'Защищённая страница' }).click();
  await expect(page).toHaveURL(
    /\/login\?reason=expired&next=%2Fapp%2Fcandidates%3Fsource%3Dwork%26city%3Ddnipro$/,
  );
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByRole('status'),
  ).toHaveText('Войдите снова, чтобы продолжить работу.');
});

test('a pending login cannot revive a cleared session', async ({ page }) => {
  await page.goto('/__dev/auth');
  await page.getByLabel('Сценарий входа').selectOption('loading');
  await page.getByLabel('Логин', { exact: true }).fill('client');
  await page.getByLabel('Пароль', { exact: true }).fill('demo');
  await page
    .getByRole('button', { name: 'Войти в кабинет', exact: true })
    .click();
  await page.getByRole('button', { name: 'Завершить сессию' }).click();
  await expect(
    page.getByRole('button', { name: 'Повторить вход' }),
  ).toBeEnabled();
  await expect(page.getByLabel('Профиль сессии')).toHaveText('нет');
  expect(
    await page.evaluate(() => sessionStorage.getItem('crm-demo-session')),
  ).toBeNull();
  await expect(page).toHaveURL(/\/__dev\/auth$/);
});
