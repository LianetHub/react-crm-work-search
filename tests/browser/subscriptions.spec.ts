import { expect, test } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
});
test('subscriptions open the delivered base, retain filters in browser history and survive reload', async ({
  page,
}) => {
  await page.goto('/app/subscriptions');
  await expect(
    page.getByRole('heading', { name: 'Мои подписки', exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('article', { name: 'Robota.ua' })
      .getByText('Подписка закончилась', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Открыть сохранённую базу' }).click();
  await expect(page).toHaveURL(/source=robotaua/);
  await expect(page.locator('[data-candidate-row]')).toHaveCount(5);
  await page.goBack();
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Открыть сохранённую базу' }),
  ).toBeVisible();
  await page
    .getByRole('article', { name: 'Work.ua' })
    .getByRole('button', { name: 'Перейти к кандидатам' })
    .click();
  await expect(page).toHaveURL(/source=work/);
});
test('one source, warning boundary, contact and inclusive expiry stay consistent', async ({
  page,
}) => {
  await page.goto('/app/subscriptions');
  await expect(page.getByRole('article', { name: 'Work.ua' })).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setNow('2026-12-02T10:00:00Z');
    runtime.mock.setSubscriptions([
      {
        source: 'work',
        state: 'active',
        endsAt: '2026-12-09T21:59:59.999Z',
        hasHistory: true,
      },
      { source: 'robotaua', state: 'none', endsAt: null, hasHistory: false },
    ]);
    const opened: string[] = [];
    (window as any).contactUrls = opened;
    window.open = (url) => {
      opened.push(String(url));
      return null;
    };
  });
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Уведомления', exact: true })
    .click();
  await page.getByRole('link', { name: 'Мои подписки', exact: true }).click();
  await expect(
    page.getByText('Work.ua заканчивается через 7 дней', { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('article', { name: 'Robota.ua' })
      .getByText('Источник не подключён'),
  ).toBeVisible();
  await page
    .getByRole('article', { name: 'Work.ua' })
    .getByRole('button')
    .click();
  expect(await page.evaluate(() => (window as any).contactUrls)).toEqual([
    'https://t.me/wertuy21775',
  ]);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setNow('2026-12-09T21:59:59.999Z');
  });
  await expect(page.getByText('Последний день', { exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setNow('2026-12-09T22:00:00Z');
  });
  await expect(
    page.getByRole('button', { name: 'Открыть сохранённую базу' }),
  ).toBeVisible();
  for (const width of [360, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
  }
});
test('errors retry and unavailable API never claims access', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all');
  await expect(page.locator('[data-candidate-row]').first()).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('subscriptions.list', 'offline');
  });
  await page.getByRole('link', { name: 'Мои подписки', exact: true }).click();
  await expect(
    page.getByText('Не удалось загрузить подписки', { exact: true }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.services.subscriptions.list = async () => ({
      kind: 'unavailable',
      capability: 'A03',
      reason: 'No endpoint',
    });
  });
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(
    page.getByText('Подписки пока недоступны на сервере'),
  ).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(0);
});
test('denied source preserves URL, while active empty sources and history remain accessible', async ({
  page,
}) => {
  await page.goto('/app/subscriptions');
  await expect(page.getByRole('article', { name: 'Work.ua' })).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setSubscriptions([
      { source: 'work', state: 'none', endsAt: null, hasHistory: false },
      {
        source: 'robotaua',
        state: 'active',
        endsAt: '2027-01-04T21:59:59.999Z',
        hasHistory: false,
      },
    ]);
  });
  await page.getByRole('link', { name: 'Work.ua', exact: true }).click();
  await expect(
    page.getByText('Нет доступа к источнику', { exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/source=work$/);
  await expect(page.locator('[data-candidate-row]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Посмотреть подписки' }).click();
  await expect(page).toHaveURL(/subscriptions$/);
  await page.goBack();
  await expect(
    page.getByText('Нет доступа к источнику', { exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Robota.ua', exact: true }).click();
  await expect(page.locator('[data-candidate-row]')).toHaveCount(5);
  await page.getByRole('link', { name: 'Мои подписки', exact: true }).click();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('candidates.list', 'empty');
  });
  await page
    .getByRole('article', { name: 'Robota.ua' })
    .getByRole('button')
    .click();
  await expect(
    page.getByText('Кандидатов пока нет', { exact: true }),
  ).toBeVisible();
});
test('expiry removes arrival prompts while leaving historical candidates visible', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=work');
  await expect(
    page.getByRole('button', {
      name: 'Днепр, +2 новых кандидата',
      exact: true,
    }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setNow('2027-01-04T22:00:00Z');
  });
  await expect(
    page.getByRole('button', {
      name: 'Днепр, +2 новых кандидата',
      exact: true,
    }),
  ).toHaveCount(0);
  await expect(page.locator('[data-candidate-row]')).toHaveCount(5);
});
