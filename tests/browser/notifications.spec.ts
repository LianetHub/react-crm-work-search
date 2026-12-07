import { expect, test } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
});
test('opening the feed preserves unread events and an event action reads only itself', async ({
  page,
}) => {
  await page.goto('/app/notifications?tab=unread');
  await expect(
    page.getByRole('button', { name: 'Непрочитанные 2', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Открыть новых кандидатов', exact: true })
    .click();
  await expect(page).toHaveURL(/source=work&status=new&city=kyiv/);
  await page.goBack();
  await expect(
    page.getByRole('button', { name: 'Непрочитанные 1', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Киев, +1 новый кандидат', { exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Все', exact: true }).click();
  await expect(
    page.getByText('Киев, +1 новый кандидат', { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Непрочитанные 1', exact: true }),
  ).toBeVisible();
});

test('bulk read snapshots loaded events and retries only failures, with one shared badge', async ({
  page,
}) => {
  await page.goto('/app/notifications');
  await expect(
    page.getByRole('button', { name: 'Непрочитанные 2' }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    const original = runtime.services.notifications.markRead;
    let fail = true;
    const calls: string[] = [];
    (window as any).readCalls = calls;
    runtime.services.notifications.markRead = async (id: string) => {
      calls.push(id);
      if (id === 'demo-notification-2' && fail) {
        fail = false;
        return { kind: 'error', code: 'network', message: 'offline' };
      }
      return original(id);
    };
    runtime.mock.setScenario('notifications.markRead', 'loading');
  });
  await page
    .getByRole('button', { name: 'Прочитать все', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Прочитать все', exact: true }),
  ).toBeDisabled();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.addNotification({
      id: 'late-event',
      kind: 'candidates',
      source: 'work',
      city: 'dnipro',
      title: 'Позднее поступление',
      body: '',
      read: false,
      createdAt: '2026-12-04T09:00:01.000Z',
    });
    runtime.mock.setScenario('notifications.markRead', 'success');
    runtime.mock.release('notifications.markRead');
  });
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByRole('alert'),
  ).toContainText('Не все уведомления прочитаны');
  await expect(page.locator('[data-notification-count]')).toHaveAttribute(
    'data-notification-count',
    '1',
  );
  await page
    .getByRole('button', { name: 'Прочитать все', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Непрочитанные 0' }),
  ).toBeVisible();
  expect(await page.evaluate(() => (window as any).readCalls)).toEqual([
    'demo-notification-1',
    'demo-notification-2',
    'demo-notification-2',
  ]);
  // Re-entering the feed refreshes it; the event arriving during the batch remains unread.
  await page.getByRole('link', { name: 'Мои подписки', exact: true }).click();
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Уведомления', exact: true })
    .click();
  await expect(
    page.getByText('Позднее поступление', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Непрочитанные 1' }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Меню', exact: true }).click();
  await expect(
    page
      .getByRole('dialog')
      .getByRole('link', { name: 'Уведомления 1', exact: true }),
  ).toBeVisible();
});
test('failed action stays on the feed and successful retry preserves its original target', async ({
  page,
}) => {
  await page.goto('/app/notifications?tab=unread');
  await expect(
    page.getByRole('button', { name: 'Непрочитанные 2' }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('notifications.markRead', 'offline');
  });
  await page
    .getByRole('button', { name: 'Открыть новых кандидатов', exact: true })
    .click();
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByRole('alert'),
  ).toContainText('Не все уведомления прочитаны');
  await expect(page).toHaveURL(/notifications\?tab=unread$/);
  await expect(
    page.getByRole('button', { name: 'Непрочитанные 2' }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('notifications.markRead', 'success');
  });
  await page
    .getByRole('button', { name: 'Прочитать все', exact: true })
    .click();
  await expect(page).toHaveURL(/source=work&status=new&city=kyiv/);
  await page.goBack();
  await page.getByRole('button', { name: 'Все', exact: true }).click();
  await page
    .getByRole('button', { name: 'Открыть кандидатов', exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/source=work&city=kyiv/);
  expect(new URL(page.url()).searchParams.has('status')).toBe(false);
});
test('empty, offline, unavailable and loading feeds recover without synthetic events', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all');
  await expect(page.getByRole('heading', { name: /^Кандидаты/ })).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('notifications.list', 'loading');
  });
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Уведомления', exact: true })
    .click();
  // A refetch retains the existing cached feed; first-load fixtures cover the skeleton.
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.release('notifications.list');
    runtime.mock.setScenario('notifications.list', 'offline');
  });
  await page.getByRole('link', { name: 'Мои подписки', exact: true }).click();
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Уведомления', exact: true })
    .click();
  await expect(
    page.getByText('Не удалось загрузить уведомления', { exact: true }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('notifications.list', 'empty');
  });
  await page
    .getByRole('button', { name: 'Повторить загрузку', exact: true })
    .click();
  await expect(
    page.getByText('Уведомлений пока нет', { exact: true }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.services.notifications.list = async () => ({
      kind: 'unavailable',
      capability: 'A13',
      message: 'Unavailable',
    });
  });
  await page.getByRole('link', { name: 'Мои подписки', exact: true }).click();
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Уведомления', exact: true })
    .click();
  await expect(
    page.getByText('Лента уведомлений пока недоступна на сервере', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Непрочитанные', exact: true }),
  ).toBeVisible();
  await expect(
    page.locator('[data-shell-topbar]').getByText('—', { exact: true }),
  ).toHaveCount(0);
});
test('arrival banner passes captured as_of, updates only arrival counters and keeps later arrivals', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all');
  const banner = page.getByRole('button', {
    name: /Днепр, \+2 новых кандидата/,
  });
  await expect(banner).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.addArrival({
      source: 'work',
      city: 'Дніпро',
      visibleAt: '2026-12-04T09:00:01.000Z',
    });
  });
  await banner.click();
  await expect(page).toHaveURL(/source=work&status=new&city=dnipro/);
  await expect(
    page.getByRole('button', { name: /Днепр, \+1 новый кандидат/ }),
  ).toBeVisible();
  await expect(page.locator('[data-notification-count]')).toHaveAttribute(
    'data-notification-count',
    '2',
  );
});
test('notifications remain usable at intermediate widths and show the all-read state', async ({
  page,
}) => {
  await page.goto('/app/notifications');
  await expect(
    page.getByRole('button', { name: 'Непрочитанные 2' }),
  ).toBeVisible();
  for (const width of [360, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 992 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 360, height: 844 });
  await page.getByRole('button', { name: 'Непрочитанные 2' }).click();
  await page.getByRole('button', { name: 'Прочитать все' }).click();
  await expect(
    page.getByText('Все уведомления прочитаны', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Показать все' }).click();
  await expect(
    page.getByText('Киев, +1 новый кандидат', { exact: true }),
  ).toBeVisible();
});
