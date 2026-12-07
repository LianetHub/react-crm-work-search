import { test, expect, type Page } from '@playwright/test';

const stack = (page: Page) =>
  page.getByRole('region', { name: 'Уведомления действий' });
async function login(page: Page, role = 'client') {
  await page.addInitScript((role) => {
    sessionStorage.setItem('crm-demo-session', role);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => {} },
      configurable: true,
    });
  }, role);
}

test('preview status and note feedback share the global stack without changing card geometry', async ({
  page,
}) => {
  await login(page);
  await page.goto('/app/candidates?selected=3');
  const preview = page.getByRole('complementary', { name: 'Превью кандидата' });
  await expect(preview.getByRole('combobox')).toBeEnabled();
  const height = await preview.evaluate(
    (el) => el.getBoundingClientRect().height,
  );
  await preview.getByRole('combobox').click();
  await page.getByRole('option', { name: 'Одобрен', exact: true }).click();
  await expect(stack(page)).toHaveCount(0);
  await expect(preview).not.toContainText('Статус сохранён');
  expect(
    await preview.evaluate((el) => el.getBoundingClientRect().height),
  ).toBe(height);
  await preview.getByRole('textbox').fill('Личная заметка для проверки тостов');
  await preview.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(
    stack(page).getByText('Состояние кандидата сохранено', { exact: true }),
  ).toBeVisible();
  await expect(preview).not.toContainText('Заметка сохранена');
  await expect(stack(page)).toHaveCount(1);
});

test('action feedback survives navigation but discarding a draft and logout clears it', async ({
  page,
}) => {
  await login(page);
  await page.goto('/app/candidates/3');
  await expect(
    page.getByRole('combobox', { name: 'Текущий статус', exact: true }),
  ).toBeEnabled();
  await page.getByTitle('Скопировать телефон').click();
  await page.getByRole('button', { name: 'К списку', exact: true }).click();
  await expect(
    stack(page).getByText('Номер телефона скопирован'),
  ).toBeVisible();
  const preview = page.getByRole('complementary', { name: 'Превью кандидата' });
  await preview.getByRole('combobox').click();
  await page.getByRole('option', { name: 'Одобрен', exact: true }).click();
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Сохранить изменения?' })
    .getByRole('button', { name: 'Не сохранять', exact: true })
    .click();
  await expect(page).toHaveURL(/\/login/);
  await expect(stack(page)).toHaveCount(0);
  await page.getByLabel('Логин', { exact: true }).fill('admin');
  await page.getByLabel('Пароль', { exact: true }).fill('demo');
  await page.getByRole('button', { name: 'Войти в кабинет' }).click();
  await expect(page).toHaveURL(/\/admin\/resumes/);
  await expect(stack(page)).toHaveCount(0);
});

test('status error keeps the draft for retry from the save button', async ({
  page,
}) => {
  await login(page);
  await page.goto('/app/candidates?selected=3');
  await expect(
    page
      .getByRole('complementary', { name: 'Превью кандидата' })
      .getByRole('combobox'),
  ).toBeEnabled();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('candidates.setStatus', 'error');
  });
  await page
    .getByRole('complementary', { name: 'Превью кандидата' })
    .getByRole('combobox')
    .click();
  await page.getByRole('option', { name: 'Одобрен', exact: true }).click();
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(stack(page).getByRole('alert')).toContainText(
    'Статус не сохранён',
  );
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('candidates.setStatus', 'success');
  });
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(stack(page)).toContainText('Состояние кандидата сохранено');
  expect(
    await page.evaluate(async () => {
      const p = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ p);
      return (await runtime.services.candidates.status(3)).data;
    }),
  ).toBe('approved');
});

for (const theme of ['light', 'dark'])
  test(`mobile modal uses the same top-right toast and supports keyboard close ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/__dev/autoload-fixture?state=deleteerror&theme=${theme}`);
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(stack(page).getByRole('alert')).toBeVisible();
    const box = await stack(page).boundingBox();
    expect(box!.y).toBe(80);
    expect(box!.x).toBeGreaterThanOrEqual(8);
    expect(box!.x + box!.width).toBeLessThanOrEqual(390);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(390);
    await dialog.focus();
    const close = stack(page).getByRole('button', {
      name: 'Закрыть уведомление',
    });
    for (
      let i = 0;
      i < 8 && !(await close.evaluate((el) => el === document.activeElement));
      i++
    )
      await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(stack(page)).toHaveCount(0);
    await expect(dialog).toBeVisible();
  });

test('administrator copy actions also stack and use the shared close control', async ({
  page,
}) => {
  await login(page, 'admin');
  await page.goto('/admin/accounts?role=user');
  const copy = page.getByRole('button', { name: 'Копировать логин' }).first();
  await copy.click();
  await copy.click();
  await expect(
    stack(page).getByText('Логин скопирован', { exact: true }),
  ).toHaveCount(2);
  await stack(page)
    .getByRole('button', { name: 'Закрыть уведомление' })
    .first()
    .click();
  await expect(
    stack(page).getByText('Логин скопирован', { exact: true }),
  ).toHaveCount(1);
});
