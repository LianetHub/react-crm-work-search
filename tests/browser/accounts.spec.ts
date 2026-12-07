import { expect, test, type Page } from '@playwright/test';
const fill = async (page: Page, username = 'new.operator') => {
  await page.getByLabel('Имя', { exact: true }).fill('Новый сотрудник');
  await page.getByLabel('Логин', { exact: true }).fill(username);
  await page.getByLabel('Пароль', { exact: true }).fill('Chosen demo password');
};
const scenario = async (page: Page, value: string) =>
  page.evaluate(async (value) => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    runtime.mock.setScenario('accounts.create', value);
  }, value);
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('accounts-test-init')) {
      sessionStorage.setItem('crm-demo-session', 'admin');
      sessionStorage.setItem('accounts-test-init', '1');
    }
  });
});

test('creates client, hides password, refreshes the list and grants no subscription', async ({
  page,
}) => {
  await page.goto('/admin/accounts');
  await page
    .getByRole('button', { name: 'Создать аккаунт', exact: true })
    .click();
  await fill(page);
  await page
    .getByRole('button', { name: 'Создать аккаунт', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Аккаунт создан', exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue(
    'Скрыт после создания',
  );
  await page.getByRole('button', { name: 'К списку аккаунтов' }).click();
  await expect(
    page.getByRole('rowheader', { name: 'Новый сотрудник, new.operator' }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('rowheader', { name: 'Новый сотрудник, new.operator' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await page.getByLabel('Логин', { exact: true }).fill('new.operator');
  await page.getByLabel('Пароль', { exact: true }).fill('Chosen demo password');
  await page.getByRole('button', { name: 'Войти в кабинет' }).click();
  await expect(page).toHaveURL(/\/app\/candidates/);
  await page.goto('/app/subscriptions');
  await expect(
    page.getByText('Нет активных подписок', { exact: true }),
  ).toBeVisible();
  await page.goto('/admin/accounts/new');
  await expect(
    page.getByRole('heading', { name: 'Нет доступа' }),
  ).toBeVisible();
});

test('admin creation requires confirmation and leaves no password in account audit', async ({
  page,
}) => {
  await page.goto('/admin/accounts/new');
  await fill(page, 'another.admin');
  await page
    .getByRole('button', { name: 'Администратор', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Создать аккаунт', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toContainText('another.admin');
  await page.getByRole('button', { name: 'Проверить данные' }).click();
  await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue(
    'Chosen demo password',
  );
  await page
    .getByRole('button', { name: 'Создать аккаунт', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Создать администратора', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Аккаунт создан', exact: true }),
  ).toBeVisible();
  const records = await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    return runtime.services.audit.list({
      page: 1,
      pageSize: 100,
      event: 'account.create',
    });
  });
  expect(JSON.stringify(records)).not.toContain('Chosen demo password');
  expect(records).toMatchObject({ kind: 'ok', data: { count: 1 } });
  await page.getByRole('button', { name: 'Создать ещё' }).click();
  await expect(page.getByLabel('Имя', { exact: true })).toHaveValue('');
  await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue('');
});

test('required fields, duplicate and service failure preserve recoverable input', async ({
  page,
}) => {
  await page.goto('/admin/accounts/new');
  await page
    .getByRole('button', { name: 'Создать аккаунт', exact: true })
    .click();
  await expect(page.getByLabel('Имя', { exact: true })).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await fill(page, 'admin');
  await page
    .getByRole('button', { name: 'Создать аккаунт', exact: true })
    .click();
  await expect(
    page.getByText('Логин admin уже занят. Выберите другой логин.'),
  ).toBeVisible();
  await page.getByLabel('Логин', { exact: true }).fill('retry.user');
  await scenario(page, 'error');
  await page
    .getByRole('button', { name: 'Создать аккаунт', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText('Аккаунт не создан');
  await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue(
    'Chosen demo password',
  );
  await scenario(page, 'success');
  await page.getByRole('button', { name: 'Повторить создание' }).click();
  await expect(
    page.getByRole('heading', { name: 'Аккаунт создан', exact: true }),
  ).toBeVisible();
});

test('pending prevents duplicates and leaving, while ordinary drafts can be discarded', async ({
  page,
}) => {
  await page.goto('/admin/accounts/new');
  await fill(page);
  await page.getByRole('button', { name: 'Отмена', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Остаться', exact: true }).click();
  await expect(page.getByLabel('Имя', { exact: true })).toHaveValue(
    'Новый сотрудник',
  );
  await scenario(page, 'loading');
  await page
    .getByRole('button', { name: 'Создать аккаунт', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Создать аккаунт', exact: true }),
  ).toBeDisabled();
  await page.getByRole('link', { name: 'Аккаунты', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Уйти без сохранения' }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Остаться', exact: true }).click();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.release('accounts.create');
  });
  await expect(
    page.getByRole('heading', { name: 'Аккаунт создан', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Создать ещё' }).click();
  await page.getByLabel('Имя', { exact: true }).fill('Черновик');
  await page.getByRole('link', { name: 'Аккаунты', exact: true }).click();
  await page.getByRole('button', { name: 'Уйти без сохранения' }).click();
  await expect(page).toHaveURL(/\/admin\/accounts$/);
  await expect(page.getByText('Черновик', { exact: true })).toHaveCount(0);
});

test('role URL, pagination, resize, refresh and clipboard failure keep the correct account', async ({
  page,
}) => {
  await page.goto('/admin/accounts');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    for (let i = 0; i < 5; i++)
      await runtime.services.accounts.create({
        displayName: 'Тест ' + i,
        username: 'page.user.' + i,
        password: 'demo',
        role: 'client',
      });
  });
  await page.reload();
  await page.getByRole('button', { name: 'Пользователи', exact: true }).click();
  await expect(page).toHaveURL(/role=user/);
  await page.getByRole('button', { name: 'Следующие', exact: true }).click();
  await expect(page).toHaveURL(/role=user&page=2/);
  await expect(page.getByText('5–6 из 6 аккаунтов')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.getByRole('heading', { name: 'Тест 3', exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByText('5–6 из 6 аккаунтов')).toBeVisible();
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(Error('denied')) },
      configurable: true,
    }),
  );
  await page.getByRole('button', { name: 'Копировать логин' }).first().click();
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByRole('alert'),
  ).toContainText('page.user.3');
  await page
    .getByRole('button', { name: 'Создать аккаунт', exact: true })
    .click();
  await page.getByRole('button', { name: 'Отмена', exact: true }).click();
  await expect(page).toHaveURL(/role=user&page=2/);
});

test('account list errors retry and long mobile content stays inside the viewport', async ({
  page,
}) => {
  await page.goto('/admin/accounts/new');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('accounts.list', 'offline');
  });
  await page.getByRole('button', { name: 'Отмена', exact: true }).click();
  await expect(page.getByText('Нет соединения', { exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('accounts.list', 'success');
    await runtime.services.accounts.create({
      displayName: 'ОченьДлинноеИмя'.repeat(8),
      username: 'very.long.username.'.repeat(8),
      password: 'demo',
      role: 'client',
    });
  });
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  for (const width of [360, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 992 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
  }
});

for (const theme of ['light', 'dark'])
  test(
    'mobile admin form, long values and draft dialog ' + theme,
    async ({ page }) => {
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      await page.setViewportSize({ width: 360, height: 844 });
      await page.goto('/admin/accounts/new');
      await fill(page, 'mobile.' + theme);
      await page
        .getByLabel('Имя', { exact: true })
        .fill('ОченьДлинноеИмя'.repeat(8));
      for (const width of [360, 768, 1024, 1920]) {
        await page.setViewportSize({ width, height: 992 });
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
          .toBeLessThanOrEqual(width);
      }
      await page.setViewportSize({ width: 360, height: 844 });
      await page
        .getByRole('button', { name: 'Администратор', exact: true })
        .click();
      await page
        .getByRole('button', { name: 'Создать аккаунт', exact: true })
        .click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Проверить данные' }).click();
      await page.getByRole('button', { name: 'Отмена', exact: true }).click();
      await page.getByRole('button', { name: 'Остаться', exact: true }).click();
      await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue(
        'Chosen demo password',
      );
      await page
        .getByRole('button', { name: 'Создать аккаунт', exact: true })
        .click();
      await page
        .getByRole('button', { name: 'Создать администратора', exact: true })
        .click();
      await expect(
        page.getByRole('heading', { name: 'Аккаунт создан', exact: true }),
      ).toBeVisible();
      await page.getByRole('button', { name: 'К списку аккаунтов' }).click();
      await expect(
        page.getByText('mobile.' + theme, { exact: true }),
      ).toBeVisible();
    },
  );
