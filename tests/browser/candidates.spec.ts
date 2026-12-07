import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
});

test('desktop selects the first candidate and marks only New as Viewed', async ({
  page,
}) => {
  await page.goto('/app/candidates');
  await expect(page).toHaveURL(/selected=1/);
  const preview = page.getByRole('complementary', { name: 'Превью кандидата' });
  await expect(
    preview.getByRole('combobox', { name: 'Статус', exact: true }),
  ).toContainText('Просмотрен');
  await page.locator('[data-candidate-row]').nth(2).getByRole('button').click();
  await expect(page).toHaveURL(/selected=3/);
  await expect(
    preview.getByRole('combobox', { name: 'Статус', exact: true }),
  ).toContainText('Недозвон');
  await page
    .getByRole('group', { name: 'Статусы кандидатов' })
    .getByRole('button', { name: /^Новый \d+$/ })
    .click();
  await expect(preview.getByRole('heading', { level: 2 })).toContainText(
    'Виктория Гончаренко',
  );
  await expect(page.locator('[data-candidate-row]')).toHaveCount(5);
});

test('list distinguishes loading, empty, server error and offline without losing filters', async ({
  page,
}) => {
  for (const [scenario, title] of [
    ['loading', 'Загрузка'],
    ['empty', 'Кандидатов пока нет'],
    ['error', 'Не удалось загрузить кандидатов'],
    ['offline', 'Нет соединения'],
  ]) {
    await page.goto('/__dev/candidates');
    await page.getByLabel('Сценарий списка').selectOption(scenario!);
    await page.getByRole('link', { name: 'Открыть список' }).click();
    await expect(page).toHaveURL(/source=work&city=dnipro&q=/);
    if (scenario === 'loading')
      await expect(page.getByLabel('Загрузка', { exact: true })).toBeVisible();
    else await expect(page.getByText(title!, { exact: true })).toBeVisible();
    if (['error', 'offline'].includes(scenario!)) {
      await page
        .getByRole('button', { name: 'Повторить загрузку', exact: true })
        .click();
      await expect(page.getByText(title!, { exact: true })).toBeVisible();
    }
  }
});

test('manual status changes retain the selected card until another candidate is opened', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&status=viewed&selected=2');
  const preview = page.getByRole('complementary', { name: 'Превью кандидата' });
  await preview.getByRole('combobox', { name: 'Статус', exact: true }).click();
  await page.getByRole('option', { name: 'Архив', exact: true }).click();
  await preview.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(preview.getByRole('heading', { level: 2 })).toContainText(
    'Богдан Мельник',
  );
  await expect(
    preview.getByRole('combobox', { name: 'Статус', exact: true }),
  ).toContainText('Архив');
  await expect(
    page.locator('[data-candidate-row]').filter({ hasText: 'Богдан Мельник' }),
  ).toHaveCount(1);
  await page
    .locator('[data-candidate-row]')
    .filter({ hasText: 'Иван Соколов' })
    .getByRole('button')
    .click();
  await expect(preview.getByRole('heading', { level: 2 })).toContainText(
    'Иван Соколов',
  );
  await expect(
    page.locator('[data-candidate-row]').filter({ hasText: 'Богдан Мельник' }),
  ).toHaveCount(0);
});

test('pagination clamps invalid pages and resizing keeps the page and five entries', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&page=999');
  await expect(page).toHaveURL(/page=48/);
  await expect(page.locator('[data-candidate-row]')).toHaveCount(5);
  await page.goto('/app/candidates?source=all&page=2');
  for (const width of [360, 390, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page).toHaveURL(/page=2/);
    await expect(page.locator('[data-candidate-row]')).toHaveCount(5);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});

test('mobile filters apply together, discard on close and expose all statuses', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app/candidates?source=all&page=2');
  await page.getByRole('button', { name: 'Фильтры', exact: true }).click();
  const sheet = page.getByRole('dialog', { name: 'Фильтры' });
  await sheet.getByLabel('Поиск', { exact: true }).fill('Оператор');
  await sheet.getByRole('radio', { name: 'Work.ua', exact: true }).click();
  await expect(page).toHaveURL(/source=all&page=2$/);
  await sheet.getByRole('combobox', { name: 'Город', exact: true }).click();
  await page.getByRole('option', { name: 'Днепр', exact: true }).click();
  await sheet.getByRole('combobox', { name: 'Статус', exact: true }).click();
  await expect(page.getByRole('option')).toHaveCount(23);
  await sheet
    .getByRole('combobox', { name: 'Статус', exact: true })
    .press('Escape');
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: 'Применить', exact: true }).click();
  await expect(page).toHaveURL(/source=work&city=dnipro&q=/);
  await expect(page.locator('[data-candidate-row]')).toHaveCount(5);
  await page.getByRole('button', { name: 'Фильтры', exact: true }).click();
  await sheet.getByRole('button', { name: 'Сбросить', exact: true }).click();
  await sheet
    .getByRole('button', { name: 'Закрыть фильтры', exact: true })
    .click();
  await expect(page).toHaveURL(/source=work&city=dnipro&q=/);
  await expect(
    page.getByRole('button', { name: 'Фильтры', exact: true }),
  ).toBeFocused();
});

test('candidate list uses all statuses initially, server totals and five rows per page', async ({
  page,
}) => {
  await page.goto('/app/candidates');
  await expect(
    page.getByRole('heading', { name: 'Кандидаты 240', exact: true }),
  ).toBeVisible();
  const statuses = page.getByRole('group', { name: 'Статусы кандидатов' });
  await expect(statuses.getByRole('button')).toHaveCount(23);
  await expect(
    statuses.getByRole('button', { name: 'Все', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-candidate-row]')).toHaveCount(5);
  await page.getByRole('button', { name: 'Страница 2', exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.locator('[data-candidate-row]').first()).toContainText(
    'Дмитрий Савченко',
  );
  await page.getByRole('radio', { name: 'Work.ua', exact: true }).click();
  await expect(page).toHaveURL(/source=work&selected=1$/);
  await expect(
    page.getByRole('heading', { name: 'Кандидаты 120', exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('radio', { name: 'Work.ua', exact: true }),
  ).toHaveAttribute('aria-checked', 'true');
  await page.goBack();
  await expect(page).toHaveURL(/page=2/);
});

test('search, city and each of the 22 statuses filter the same data set', async ({
  page,
}) => {
  // Each visible loading state now completes its 1.5-second animation cycle.
  test.setTimeout(60_000);
  await page.goto('/app/candidates?source=work&city=dnipro&q=Виктория');
  await expect(page.getByLabel('Поиск кандидатов')).toHaveValue('Виктория');
  await expect(
    page.getByRole('combobox', { name: 'Город', exact: true }),
  ).toContainText('Днепр');
  await expect(
    page.getByRole('heading', { name: 'Кандидаты 1', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Поиск кандидатов').fill('Архитектор');
  await expect(page).toHaveURL(/q=%D0%90/);
  await expect(
    page.getByText('Никого не нашли', { exact: true }),
  ).toBeVisible();
  await page.goto('/app/candidates');
  const statuses = page
    .getByRole('group', { name: 'Статусы кандидатов' })
    .getByRole('button')
    .filter({ hasNotText: /^Все$/ });
  for (let i = 0; i < 22; i++) {
    await statuses.nth(i).click();
    await expect(statuses.nth(i)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-candidate-row]')).toHaveCount(5);
    await expect(page).toHaveURL(/status=/);
  }
});
