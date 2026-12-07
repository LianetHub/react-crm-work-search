import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('crm-demo-session')) {
      sessionStorage.setItem('crm-demo-session', 'admin');
    }
  });
});

test('support persists, conflicts keep drafts, and navigation guards changes', async ({
  page,
}) => {
  await page.goto('/admin/settings');
  await expect(page).toHaveURL(/\/admin\/settings\/support$/);
  await page.getByLabel('Название контакта').fill('Новая поддержка');
  await page.getByLabel('Адрес', { exact: true }).fill('@crm_help');
  await page.getByRole('button', { name: 'Telegram', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Остаться', exact: true }).click();
  await expect(page.getByLabel('Название контакта')).toHaveValue(
    'Новая поддержка',
  );
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    await runtime.services.settings.saveSupport(
      { name: 'Другой администратор', address: '@other_help' },
      0,
    );
  });
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Загрузить актуальные данные' }),
  ).toBeVisible();
  await expect(page.getByLabel('Название контакта')).toHaveValue(
    'Новая поддержка',
  );
  await page
    .getByRole('button', { name: 'Загрузить актуальные данные' })
    .click();
  await page.getByRole('button', { name: 'Подтвердить', exact: true }).click();
  await expect(page.getByLabel('Название контакта')).toHaveValue(
    'Другой администратор',
  );
  await page.getByLabel('Адрес', { exact: true }).fill('@crm_help');
  await page.getByRole('button', { name: 'Telegram', exact: true }).click();
  await page.getByRole('button', { name: 'Сохранить и перейти' }).click();
  await expect(
    page.getByRole('heading', { name: 'Бот не подключён' }),
  ).toBeVisible();
  await page.reload();
  await page.goto('/admin/settings/support');
  await expect(page.getByLabel('Адрес', { exact: true })).toHaveValue(
    'https://t.me/crm_help',
  );
  await page.evaluate(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
  await page.goto('/app/subscriptions');
  await expect(
    page.getByRole('link', { name: 'Помощь', exact: true }),
  ).toHaveAttribute('href', 'https://t.me/crm_help');
});

test('failed refresh and pending writes keep the settings draft', async ({
  page,
}) => {
  await page.goto('/admin/settings/support');
  await page.getByLabel('Название контакта').fill('Сохранённая поддержка');
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    runtime.mock.setScenario('settings.support', 'offline');
    runtime.mock.setScenario('settings.saveSupport', 'loading');
  });
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(page.getByLabel('Название контакта')).toBeDisabled();
  await page.getByRole('button', { name: 'Telegram', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Сохранить и перейти' }),
  ).toBeDisabled();
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    runtime.mock.release('settings.saveSupport');
  });
  await expect(page.getByLabel('Название контакта')).toBeEnabled();
  await page.getByRole('button', { name: 'Остаться', exact: true }).click();
  await expect(page.getByLabel('Название контакта')).toHaveValue(
    'Сохранённая поддержка',
  );
  await expect(
    page.getByRole('button', { name: 'Сохранить', exact: true }),
  ).toBeDisabled();
  await page.getByLabel('Название контакта').fill('Черновик');
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    runtime.mock.setScenario('settings.saveSupport', 'conflict');
  });
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await page
    .getByRole('button', { name: 'Загрузить актуальные данные' })
    .click();
  await page.getByRole('button', { name: 'Подтвердить', exact: true }).click();
  await expect(page.getByLabel('Название контакта')).toHaveValue('Черновик');
  await page.getByRole('button', { name: 'Сбросить', exact: true }).click();
  await expect(page.getByLabel('Название контакта')).toHaveValue(
    'Сохранённая поддержка',
  );
});

test('Telegram connects safely, edits directions, tests and cancels queue', async ({
  page,
}) => {
  const external: string[] = [];
  page.on('request', (request) => {
    if (/api\.telegram\.org/.test(request.url())) {
      external.push(request.url());
    }
  });
  await page.goto('/admin/settings/telegram');
  await page
    .getByRole('button', { name: 'Подключить бота', exact: true })
    .click();
  await page
    .getByLabel('Новый токен бота', { exact: true })
    .fill('not-a-real-secret');
  await page
    .getByRole('button', { name: 'Подключить бота', exact: true })
    .click();
  await expect(
    page.getByLabel('Новый токен бота', { exact: true }),
  ).toHaveValue('');
  await page.getByLabel('Новый токен бота', { exact: true }).fill('demo-token');
  await page
    .getByRole('button', { name: 'Подключить бота', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Бот подключён' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Добавить направление' }).click();
  await page.getByLabel('Название', { exact: true }).fill('Работа с резюме');
  await page.getByLabel('Канал или группа').fill('@demo_channel');
  await page
    .getByRole('checkbox', { name: 'Одобрено вручную', exact: true })
    .check();
  await page.getByRole('switch', { name: 'Отправлять события' }).click();
  await page.getByRole('button', { name: 'Сохранить направление' }).click();
  const card = page.getByRole('region', {
    name: 'Работа с резюме',
    exact: true,
  });
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: 'Отправить тест' }).click();
  await expect(card).toContainText('Последний тест:');
  await expect(
    page.getByRole('region', { name: 'Доставка Telegram' }),
  ).toContainText('Статус доставки неизвестен');
  await card.getByRole('button', { name: 'Изменить', exact: true }).click();
  await page.getByLabel('Канал или группа').fill('@other_channel');
  await page.getByRole('button', { name: 'Сохранить направление' }).click();
  await expect(page.getByRole('dialog')).toContainText('Ожидающие отправки');
  await page.getByRole('button', { name: 'Подтвердить', exact: true }).click();
  await expect(card).toContainText('@other_channel');
  await card.getByRole('button', { name: 'Отключить', exact: true }).click();
  await page.getByRole('button', { name: 'Подтвердить', exact: true }).click();
  await expect(
    card.getByRole('button', { name: 'Включить', exact: true }),
  ).toBeVisible();
  const storage = await page.evaluate(() =>
    JSON.stringify({ ...localStorage, ...sessionStorage }),
  );
  expect(storage).not.toContain('not-a-real-secret');
  expect(storage).not.toContain('demo-token');
  await page.reload();
  await expect(card).toContainText('@other_channel');
  await card.getByRole('button', { name: 'Удалить', exact: true }).click();
  await page.getByRole('button', { name: 'Подтвердить', exact: true }).click();
  await expect(card).toHaveCount(0);
  expect(external).toEqual([]);
});

for (const theme of ['light', 'dark']) {
  test(
    'settings layouts, themes, legacy route and journal ' + theme,
    async ({ page }, testInfo) => {
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      await page.goto('/admin/autoload?city=1#form');
      await expect(page).toHaveURL(/\/admin\/settings\/autoload\?city=1#form$/);
      for (const width of [360, 390, 768, 1586, 1920]) {
        await page.setViewportSize({ width, height: 992 });
        for (const tab of ['Поддержка', 'Telegram', 'Оформление']) {
          await page.getByRole('button', { name: tab, exact: true }).click();
          await expect(
            page.getByRole('heading', { name: 'Настройки', exact: true }),
          ).toBeVisible();
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
          ).toBeLessThanOrEqual(width);
        }
      }
      await page
        .getByRole('button', { name: 'Поддержка', exact: true })
        .click();
      await page.screenshot({
        path: testInfo.outputPath('support-' + theme + '.png'),
        fullPage: true,
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.getByRole('button', { name: 'Telegram', exact: true }).click();
      await page.getByRole('button', { name: 'Добавить направление' }).click();
      await page.getByRole('button', { name: 'Выбрать все' }).click();
      await page.screenshot({
        path: testInfo.outputPath('editor-' + theme + '.png'),
        fullPage: true,
      });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(390);
      await page.getByRole('button', { name: 'Отмена', exact: true }).click();
      await page.getByRole('button', { name: 'Не сохранять' }).click();
      await page
        .getByRole('button', { name: 'Оформление', exact: true })
        .click();
      await page.getByRole('button', { name: 'Тёмная', exact: true }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await page.getByRole('button', { name: 'Светлая', exact: true }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      await page.goto('/admin/activity');
      await page.getByRole('link', { name: 'Настроить Telegram' }).click();
      await expect(page).toHaveURL(/\/admin\/settings\/telegram$/);
    },
  );
}
