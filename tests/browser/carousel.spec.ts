import { expect, test } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
});

test('carousel defers manual status and saves both changes before advancing', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&view=carousel&selected=3');
  await expect(
    page.getByRole('heading', { name: 'Карусель кандидатов' }),
  ).toBeVisible();
  await page.getByRole('combobox', { name: 'Изменить статус' }).click();
  await page.getByRole('option', { name: 'Одобрен', exact: true }).click();
  expect(
    await page.evaluate(async () => {
      const modulePath = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ modulePath);
      return (await runtime.services.candidates.status(3)).data;
    }),
  ).toBe('no_answer');
  await page
    .getByRole('textbox', { name: 'Личная заметка' })
    .fill('Результат карусели');
  await page.getByRole('button', { name: 'Следующий', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Сохранить изменения?' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Остаться' }).click();
  await expect(page).toHaveURL(/selected=3/);
  await page
    .getByRole('button', { name: 'Сохранить и продолжить', exact: true })
    .click();
  await expect(page).toHaveURL(/selected=4/);
  await page.getByRole('button', { name: 'Предыдущий', exact: true }).click();
  await expect(page).toHaveURL(/selected=3/);
  await expect(
    page.getByRole('combobox', { name: 'Изменить статус' }),
  ).toContainText('Одобрен');
  await expect(
    page.getByRole('textbox', { name: 'Личная заметка' }),
  ).toHaveValue('Результат карусели');
});

test('New auto-view retains the card and the next matching record is never skipped', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&status=new&view=carousel');
  await expect(page).toHaveURL(/selected=1/);
  await expect(
    page.getByRole('combobox', { name: 'Изменить статус' }),
  ).toContainText('Просмотрен');
  const remaining = await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    const result = await runtime.services.candidates.list({
      page: 1,
      pageSize: 100,
      statuses: ['new'],
    });
    if (result.kind !== 'ok') throw Error('Missing candidates');
    return result.data.items.map((candidate: { id: number }) => candidate.id);
  });
  expect(remaining.length).toBeGreaterThan(2);
  for (const id of remaining) {
    await page.getByRole('button', { name: 'Следующий', exact: true }).click();
    await expect
      .poll(() => new URL(page.url()).searchParams.get('selected'))
      .toBe(String(id));
    await expect(
      page.getByRole('combobox', { name: 'Изменить статус' }),
    ).toContainText('Просмотрен');
  }
  await page.getByRole('button', { name: 'Следующий', exact: true }).click();
  await expect(
    page.getByText('Все кандидаты просмотрены', { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText('Все кандидаты просмотрены', { exact: true }),
  ).toBeVisible();
  await page.goto(
    '/app/candidates?source=all&status=new&view=carousel&q=несуществующий',
  );
  await expect(
    page.getByText('В выборке нет кандидатов', { exact: true }),
  ).toBeVisible();
});

test('partial save retries only the unsaved operation and keeps the draft', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&view=carousel&selected=3');
  await expect(
    page.getByRole('combobox', { name: 'Изменить статус' }),
  ).toBeEnabled();
  await page.evaluate(async () => {
    const modulePath = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ modulePath);
    runtime.mock.setScenario('candidates.setNote', 'error');
  });
  await page.getByRole('combobox', { name: 'Изменить статус' }).click();
  await page.getByRole('option', { name: 'Одобрен', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Личная заметка' })
    .fill('Не потерять при ошибке');
  await page
    .getByRole('button', { name: 'Сохранить и продолжить', exact: true })
    .click();
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByText('Статус сохранён', { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByText('Заметка не сохранена', { exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/selected=3/);
  await page.evaluate(async () => {
    const modulePath = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ modulePath);
    runtime.mock.setScenario('candidates.setNote', 'success');
    runtime.mock.setScenario('candidates.setStatus', 'error');
  });
  await page
    .getByRole('button', { name: 'Сохранить и продолжить', exact: true })
    .click();
  await expect(page).toHaveURL(/selected=4/);
  await page.getByRole('button', { name: 'Предыдущий', exact: true }).click();
  await expect(
    page.getByRole('textbox', { name: 'Личная заметка' }),
  ).toHaveValue('Не потерять при ошибке');
});

test('a failed next page can retry without losing the source candidate', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&view=carousel&selected=5');
  await expect(
    page.getByRole('combobox', { name: 'Изменить статус' }),
  ).toBeEnabled();
  await page.evaluate(async () => {
    const modulePath = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ modulePath);
    runtime.mock.setScenario('candidates.list', 'error');
  });
  await page.getByRole('button', { name: 'Следующий', exact: true }).click();
  await expect(
    page.getByText('Не удалось загрузить резюме', { exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/selected=5/);
  await page.evaluate(async () => {
    const modulePath = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ modulePath);
    runtime.mock.setScenario('candidates.list', 'success');
  });
  await page
    .getByRole('button', { name: 'Повторить загрузку', exact: true })
    .click();
  await expect(page).toHaveURL(/page=2&view=carousel&selected=6/);
});

test('carousel crosses page boundaries, refreshes and retains selection in list', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&view=carousel&selected=5');
  await expect(
    page.getByRole('heading', { name: 'Карусель кандидатов' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Следующий', exact: true }).click();
  await expect(page).toHaveURL(/page=2&view=carousel&selected=6/);
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Дмитрий Савченко', exact: true }),
  ).toBeVisible();
  await page.getByRole('radio', { name: 'Список', exact: true }).click();
  await expect(page).toHaveURL(/page=2&selected=6/);
  await page.goBack();
  await expect(
    page.getByRole('heading', { name: 'Карусель кандидатов' }),
  ).toBeVisible();
  await expect(page).toHaveURL(/selected=6/);
});

test('status-only draft is protected and discard leaves server status unchanged', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&view=carousel&selected=3');
  await page.getByRole('combobox', { name: 'Изменить статус' }).click();
  await page.getByRole('option', { name: 'Одобрен', exact: true }).click();
  await page.getByRole('radio', { name: 'Список', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Сохранить изменения?' });
  await expect(dialog).toContainText('Статус или заметка не сохранены');
  await dialog.getByRole('button', { name: 'Не сохранять' }).click();
  await expect(
    page.getByRole('heading', { name: /^Кандидаты \d+$/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const modulePath = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ modulePath);
      return (await runtime.services.candidates.status(3)).data;
    }),
  ).toBe('no_answer');
});

test('failed status still saves the note and new text during pending is not lost', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&view=carousel&selected=3');
  await expect(
    page.getByRole('combobox', { name: 'Изменить статус' }),
  ).toBeEnabled();
  await page.evaluate(async () => {
    const modulePath = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ modulePath);
    runtime.mock.setScenario('candidates.setStatus', 'error');
    runtime.mock.setScenario('candidates.setNote', 'loading');
  });
  await page.getByRole('combobox', { name: 'Изменить статус' }).click();
  await page.getByRole('option', { name: 'Одобрен', exact: true }).click();
  const note = page.getByRole('textbox', { name: 'Личная заметка' });
  await note.fill('Первый текст');
  await page
    .getByRole('button', { name: 'Сохранить и продолжить', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Сохранить и продолжить', exact: true }),
  ).toBeDisabled();
  await note.fill('Новый текст во время сохранения');
  await page.evaluate(async () => {
    const modulePath = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ modulePath);
    runtime.mock.release('candidates.setNote');
  });
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByText('Заметка сохранена', { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByText('Статус не сохранён', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Повторить статус', exact: true }),
  ).toHaveCount(0);
  await expect(note).toHaveValue('Новый текст во время сохранения');
  await expect(page).toHaveURL(/selected=3/);
  await page.evaluate(async () => {
    const modulePath = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ modulePath);
    runtime.mock.setScenario('candidates.setNote', 'success');
    runtime.mock.setScenario('candidates.setStatus', 'success');
  });
  await page
    .getByRole('button', { name: 'Сохранить и продолжить', exact: true })
    .click();
  await expect(page).toHaveURL(/selected=4/);
});

test('clearing a carousel note confirms once and then advances', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&view=carousel&selected=3');
  const note = page.getByRole('textbox', { name: 'Личная заметка' });
  await note.fill('Удалить позже');
  await page
    .getByRole('button', { name: 'Сохранить и продолжить', exact: true })
    .click();
  await expect(page).toHaveURL(/selected=4/);
  await page.getByRole('button', { name: 'Предыдущий', exact: true }).click();
  await expect(note).toHaveValue('Удалить позже');
  await note.fill('');
  await page
    .getByRole('button', { name: 'Сохранить и продолжить', exact: true })
    .click();
  const dialog = page.getByRole('dialog', { name: 'Очистить личную заметку?' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Отмена', exact: true }).click();
  await expect(page).toHaveURL(/selected=3/);
  await page
    .getByRole('button', { name: 'Сохранить и продолжить', exact: true })
    .click();
  await dialog.getByRole('button', { name: 'Очистить', exact: true }).click();
  await expect(page).toHaveURL(/selected=4/);
  await page.getByRole('button', { name: 'Предыдущий', exact: true }).click();
  await expect(note).toHaveValue('');
});

test('rapid next clicks keep order and a changed filter resets the position', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&view=carousel&selected=5');
  await expect(
    page.getByRole('combobox', { name: 'Изменить статус' }),
  ).toBeEnabled();
  await page.evaluate(async () => {
    const modulePath = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ modulePath);
    runtime.mock.setScenario('candidates.list', 'loading');
  });
  await page
    .getByRole('button', { name: 'Следующий', exact: true })
    .evaluate((button) => {
      (button as HTMLButtonElement).click();
      (button as HTMLButtonElement).click();
    });
  await expect(
    page.getByRole('button', { name: 'Следующий', exact: true }),
  ).toBeDisabled();
  await page.evaluate(async () => {
    const modulePath = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ modulePath);
    runtime.mock.setScenario('candidates.list', 'success');
    runtime.mock.release('candidates.list');
  });
  await expect(page).toHaveURL(/selected=6/);
  await page.getByRole('button', { name: 'Фильтры', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Поиск', exact: true })
    .fill('Павел Сидоренко');
  await page.getByRole('button', { name: 'Применить', exact: true }).click();
  await expect(page).toHaveURL(/selected=18/);
  await expect(page).not.toHaveURL(/page=2/);
});

test('mobile carousel saves, protects menu navigation and adapts across widths', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app/candidates?source=all&view=carousel&selected=3');
  const note = page.getByRole('textbox', { name: 'Текст заметки' });
  await note.fill('Мобильная карусель');
  await page.getByRole('button', { name: 'Меню', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Меню кабинета' })
    .getByRole('link', { name: 'Мои подписки', exact: true })
    .click();
  const dialog = page.getByRole('dialog', { name: 'Сохранить изменения?' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Остаться' }).click();
  await expect(note).toHaveValue('Мобильная карусель');
  await page
    .getByRole('button', { name: 'Сохранить и продолжить', exact: true })
    .click();
  await expect(page).toHaveURL(/selected=4/);
  for (const width of [360, 390, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
