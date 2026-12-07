import { expect, test } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'admin'),
  );
});
for (const theme of ['light', 'dark'])
  test(
    'statistics filters, dates, validation and refresh ' + theme,
    async ({ page }) => {
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      await page.goto('/admin/resumes');
      await page.getByRole('link', { name: 'Статистика', exact: true }).click();
      await expect(
        page.getByRole('heading', { name: 'По источникам', exact: true }),
      ).toBeVisible();
      await page.getByRole('button', { name: '1 день', exact: true }).click();
      await expect(page).toHaveURL(/period=1/);
      await page.getByRole('button', { name: 'Work.ua', exact: true }).click();
      await expect(page).toHaveURL(/source=work&period=1/);
      await page.goBack();
      await expect(
        page.getByRole('button', { name: 'Все источники', exact: true }),
      ).toHaveAttribute('aria-pressed', 'true');
      await page.goForward();
      await expect(page).toHaveURL(/source=work&period=1/);
      await expect(
        page.getByRole('rowheader', { name: 'Robota.ua', exact: true }),
      ).toHaveCount(0);
      await page.reload();
      await expect(
        page.getByRole('button', { name: '1 день', exact: true }),
      ).toHaveAttribute('aria-pressed', 'true');
      await page
        .getByRole('button', { name: 'Выбрать дату', exact: true })
        .click();
      const field = page.getByRole('textbox', { name: 'Дата', exact: true });
      await field.fill('32.12.2026');
      await page.getByRole('button', { name: 'Применить дату' }).click();
      await expect(page.getByRole('alert')).toContainText('существующую дату');
      await expect(page).not.toHaveURL(/date=/);
      await field.fill('31.12.2026');
      await page.getByRole('button', { name: 'Применить дату' }).click();
      await expect(page.getByRole('alert')).toContainText('Будущую дату');
      await expect(page).not.toHaveURL(/date=/);
      await field.fill('03.12.2026');
      await page.getByRole('button', { name: 'Применить дату' }).click();
      await expect(page).toHaveURL(/source=work&date=2026-12-03/);
      await expect(
        page.getByText('За этот период нет событий', { exact: true }),
      ).toBeVisible();
      await page.reload();
      await expect(page).toHaveURL(/date=2026-12-03/);
      await page.getByRole('button', { name: 'Изменить период' }).click();
      await expect(page).toHaveURL(/source=work&period=today/);
    },
  );
test('mobile calendar and arbitrary widths preserve the selected period', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin/statistics?source=robotaua&period=7');
  await expect(
    page.getByRole('heading', { name: 'Robota.ua', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Выбрать дату', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page
    .getByRole('gridcell', { name: '5 декабря 2026', exact: true })
    .isDisabled()
    .then((value) => expect(value).toBe(true));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Выбрать дату' }),
  ).toBeFocused();
  for (const width of [360, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 992 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
    await expect(page).toHaveURL(/source=robotaua&period=7/);
  }
});
test('network and stalled reads never show a partial total and can retry', async ({
  page,
}) => {
  await page.goto('/admin/statistics');
  await expect(
    page.getByRole('heading', { name: 'По источникам', exact: true }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('statistics.read', 'offline');
  });
  await page.getByRole('button', { name: '2 дня', exact: true }).click();
  await expect(page.getByText('Нет соединения', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Всего одобрено' }),
  ).toHaveCount(0);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('statistics.read', 'success');
  });
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(
    page.getByRole('heading', { name: 'Всего одобрено' }),
  ).toBeVisible();
  await expect(page).toHaveURL(/period=2/);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('statistics.read', 'loading');
  });
  await page.getByRole('button', { name: '3 дня', exact: true }).click();
  await expect(
    page.getByLabel('Загрузка статистики', { exact: true }),
  ).toHaveCount(0);
  await expect(page.locator('[data-statistics]')).toHaveAttribute(
    'aria-busy',
    'true',
  );
  await expect(
    page.getByRole('heading', { name: 'Всего одобрено' }),
  ).toBeVisible();
  await expect(
    page.locator('[data-statistics] article strong').first(),
  ).not.toBeEmpty();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.release('statistics.read');
  });
  await expect(page.getByLabel('Загрузка', { exact: true })).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Всего одобрено' }),
  ).toBeVisible();
});
test('invalid direct date remains visible and clients cannot open statistics', async ({
  page,
}) => {
  await page.goto('/admin/statistics?date=2026-02-31');
  await expect(
    page.getByText('Введите существующую дату в формате ДД.ММ.ГГГГ', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page).toHaveURL(/date=2026-02-31/);
  await page.evaluate(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
  await page.goto('/admin/statistics');
  await expect(
    page.getByRole('heading', { name: 'Нет доступа' }),
  ).toBeVisible();
});

test('date-only input is independent of browser timezone and skipped local days', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    timezoneId: 'Pacific/Apia',
    viewport: { width: 1586, height: 992 },
  });
  await context.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'admin'),
  );
  const page = await context.newPage();
  await page.goto('/admin/statistics');
  await page.getByRole('button', { name: 'Выбрать дату', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Дата', exact: true })
    .fill('30.12.2011');
  await page.getByRole('button', { name: 'Применить дату' }).click();
  await expect(page).toHaveURL(/date=2011-12-30/);
  await expect(
    page.getByText('За этот период нет событий', { exact: true }),
  ).toBeVisible();
  await context.close();
});
