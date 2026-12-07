import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'admin'),
  );
});
for (const theme of ['light', 'dark'])
  test(
    'activity filters, period, navigation and delivery ' + theme,
    async ({ page }) => {
      await page.addInitScript(
        (t) => localStorage.setItem('crm-theme', t),
        theme,
      );
      await page.goto('/admin/statistics');
      await page
        .getByRole('link', { name: 'История действий', exact: true })
        .click();
      await expect(
        page.getByRole('heading', { name: 'Журнал операций' }),
      ).toBeVisible();
      await page.getByRole('button', { name: 'Следующие события' }).click();
      await expect(page).toHaveURL(/page=2/);
      await page.getByRole('button', { name: 'Все сотрудники' }).click();
      await page.getByRole('option', { name: /Демо администратор/ }).click();
      await expect(page).toHaveURL(/username=admin/);
      await expect(page).not.toHaveURL(/page=2/);
      await page.reload();
      await expect(
        page.getByRole('button', { name: 'Демо администратор', exact: true }),
      ).toBeVisible();
      await page.getByRole('button', { name: 'Все действия' }).click();
      await page
        .getByRole('option', { name: 'Резюме пропущено', exact: true })
        .click();
      await expect(page).toHaveURL(/event=resume.skip/);
      await page.goBack();
      await expect(
        page.getByRole('button', { name: 'Все действия' }),
      ).toBeVisible();
      await page.getByRole('button', { name: 'Выбрать период' }).click();
      await expect(
        page.getByRole('gridcell', { name: '4 декабря 2026', exact: true }),
      ).toHaveAttribute('aria-selected', 'true');
      await page
        .getByRole('gridcell', { name: '1 декабря 2026', exact: true })
        .click();
      await page
        .getByRole('gridcell', { name: '2 декабря 2026', exact: true })
        .click();
      await page.getByRole('button', { name: 'Применить период' }).click();
      await expect(page).toHaveURL(/from=2026-12-01&to=2026-12-02/);
      await page.reload();
      await page
        .getByRole('button', { name: '01.12.2026 — 02.12.2026', exact: true })
        .click();
      for (const day of [1, 2]) {
        await expect(
          page.getByRole('gridcell', {
            name: `${day} декабря 2026`,
            exact: true,
          }),
        ).toHaveAttribute('aria-selected', 'true');
      }
      await page.keyboard.press('Escape');
      await expect(
        page.getByText('События не найдены', { exact: true }),
      ).toBeVisible();
      await page.getByRole('button', { name: 'Сбросить фильтры' }).click();
      await expect(page).toHaveURL(new RegExp('/admin/activity$'));
      await expect(
        page.getByRole('heading', { name: 'Журнал операций' }),
      ).toBeVisible();
    },
  );
test('mobile, future dates and permissions', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin/activity');
  await expect(
    page.getByRole('heading', { name: 'Журнал операций' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Выбрать период' }).click();
  await expect(
    page.getByRole('gridcell', { name: '5 декабря 2026', exact: true }),
  ).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('button', { name: 'Выбрать период' }),
  ).toBeFocused();
  for (const width of [360, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 992 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.goto('/admin/activity?from=2026-02-31&to=2026-12-02');
  await expect(
    page.getByText('Выберите существующие даты начала и конца периода.', {
      exact: true,
    }),
  ).toBeVisible();
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
  await page.goto('/admin/activity');
  await expect(
    page.getByRole('heading', { name: 'Нет доступа' }),
  ).toBeVisible();
});

test('audit network failure, delayed read and delivery failure are independent', async ({
  page,
}) => {
  await page.goto('/admin/activity');
  await expect(
    page.getByRole('heading', { name: 'Журнал операций' }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('audit.list', 'offline');
    await runtime.services.settings.connectBot('demo-token', 0);
    await runtime.services.settings.saveDirection(
      {
        name: 'Ошибка доставки',
        destination: '@demo_error',
        enabled: true,
        events: ['settings.support'],
      },
      1,
    );
    await runtime.services.settings.saveSupport(null, 0);
    await runtime.services.settings.delivery();
  });
  await page.getByRole('button', { name: 'Следующие события' }).click();
  await expect(page.getByText('Нет соединения', { exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('audit.list', 'success');
  });
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(
    page.getByRole('heading', { name: 'Журнал операций' }),
  ).toBeVisible();
  await expect(
    page.getByText('Ошибка доставки', { exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/page=2/);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('audit.list', 'loading');
  });
  await page.getByRole('button', { name: 'Следующие события' }).click();
  await expect(page.getByLabel('Загрузка', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Журнал операций' }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.release('audit.list');
  });
  await expect(
    page.getByRole('heading', { name: 'Журнал операций' }),
  ).toBeVisible();
});
test('unknown event and long fields stay readable while summary is unavailable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto('/admin/activity');
  await expect(
    page.getByRole('heading', { name: 'Журнал операций' }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setAuditEntries([
      {
        id: 901,
        occurredAt: '2026-12-04T08:59:00Z',
        event: 'future.event.' + 'x'.repeat(90),
        objectType: 'resume',
        objectId: 123456,
        requestId: 'request-' + 'x'.repeat(100),
        user: null,
        before: null,
        after: null,
      },
    ]);
    runtime.mock.setScenario('audit.summary', 'error');
  });
  await page.getByRole('button', { name: 'Все сотрудники' }).click();
  await page.getByRole('option', { name: 'Система', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: /future.event/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('audit.list', 'offline');
  });
  await page.getByRole('button', { name: 'Все действия' }).click();
  await page
    .getByRole('option', { name: 'Одобрено вручную', exact: true })
    .click();
  await expect(page.getByText('Нет соединения', { exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('audit.list', 'success');
  });
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(
    page.getByText('События не найдены', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Сбросить фильтры' }).click();
  await expect(
    page.getByText('Бот не подключён', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Последняя активность недоступна', { exact: true }),
  ).toBeVisible();
});
