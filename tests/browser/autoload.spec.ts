import { expect, test } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'admin'),
  );
});
test('validates age bounds and saves null/false independently for each source after reload', async ({
  page,
}) => {
  await page.goto('/admin/autoload');
  const from = page.getByLabel('Днепр Work.ua От, лет', { exact: true }),
    to = page.getByLabel('Днепр Work.ua До, лет', { exact: true });
  await from.fill('101');
  await page
    .getByRole('button', { name: 'Сохранить настройки', exact: true })
    .click();
  await expect(from).toHaveAttribute('aria-invalid', 'true');
  await from.fill('');
  await to.fill('');
  await page
    .getByRole('switch', { name: 'Днепр Work.ua', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Сохранить настройки', exact: true })
    .click();
  await expect(page.getByRole('status')).toContainText('Настройки сохранены');
  await page.reload();
  await expect(from).toHaveValue('');
  await expect(to).toHaveValue('');
  await expect(
    page.getByRole('switch', { name: 'Днепр Work.ua', exact: true }),
  ).toHaveAttribute('aria-checked', 'false');
  await expect(
    page.getByLabel('Днепр Robota.ua От, лет', { exact: true }),
  ).toHaveValue('21');
});
test('partial save preserves only failed drafts and retry does not repeat successful cities', async ({
  page,
}) => {
  await page.goto('/admin/autoload');
  await expect(
    page.getByLabel('Днепр Work.ua До, лет', { exact: true }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    const original = runtime.services.cities.update;
    let failed = false;
    window.__cityUpdates = [];
    runtime.services.cities.update = async (id, input) => {
      window.__cityUpdates.push(id);
      if (id === 2 && !failed) {
        failed = true;
        return {
          kind: 'error',
          code: 'http',
          status: 503,
          message: 'Demo failure',
        };
      }
      return original(id, input);
    };
  });
  await page.getByLabel('Днепр Work.ua До, лет', { exact: true }).fill('50');
  await page.getByLabel('Киев Work.ua До, лет', { exact: true }).fill('55');
  await page
    .getByRole('button', { name: 'Сохранить настройки', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText('Киев — не сохранено');
  await expect(
    page.getByLabel('Киев Work.ua До, лет', { exact: true }),
  ).toHaveValue('55');
  await page.getByRole('button', { name: 'Повторить несохранённое' }).click();
  await expect(page.getByRole('status')).toContainText('Настройки сохранены');
  expect(await page.evaluate(() => window.__cityUpdates)).toEqual([1, 2, 2]);
});
test('create dialog adds once, survives refresh and duplicate is explicit', async ({
  page,
}) => {
  await page.goto('/admin/autoload');
  await page
    .getByRole('button', { name: 'Добавить город', exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Название города', { exact: true }).fill('Харьков');
  await dialog.getByLabel('ID площадки').nth(0).fill('demo-work-kharkiv');
  await dialog.getByLabel('От', { exact: true }).nth(0).fill('18');
  await dialog.getByLabel('До', { exact: true }).nth(0).fill('60');
  await dialog.getByLabel('ID площадки').nth(1).fill('demo-robota-kharkiv');
  await dialog.getByLabel('От', { exact: true }).nth(1).fill('18');
  await dialog.getByLabel('До', { exact: true }).nth(1).fill('60');
  await dialog
    .getByRole('button', { name: 'Добавить город', exact: true })
    .click();
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole('rowheader', { name: 'Харьков', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('switch', { name: 'Харьков Work.ua', exact: true }),
  ).toHaveAttribute('aria-checked', 'false');
  await page.reload();
  await expect(
    page.getByRole('rowheader', { name: 'Харьков', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Добавить город', exact: true })
    .click();
  await page.getByLabel('Название города', { exact: true }).fill('Харьков');
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Добавить город', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText(
    'Этот город уже добавлен',
  );
  expect(
    await page.getByRole('rowheader', { name: 'Харьков', exact: true }).count(),
  ).toBe(1);
});
test('delete confirms the scope, preserves settings on error and removes only on success', async ({
  page,
}) => {
  await page.goto('/admin/autoload');
  await page
    .getByRole('row', { name: /Киев/ })
    .getByRole('button', { name: 'Удалить город' })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Резюме и подписки сохранятся');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('cities.remove', 'error');
  });
  await dialog
    .getByRole('button', { name: 'Удалить город', exact: true })
    .click();
  await expect(
    dialog.getByRole('button', { name: 'Повторить удаление' }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('cities.remove', 'success');
  });
  await dialog.getByRole('button', { name: 'Повторить удаление' }).click();
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole('rowheader', { name: 'Киев', exact: true }),
  ).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole('rowheader', { name: 'Днепр', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('rowheader', { name: 'Киев', exact: true }),
  ).toHaveCount(0);
});
test('draft guard protects navigation and pending blocks duplicate saving and logout', async ({
  page,
}) => {
  await page.goto('/admin/autoload');
  await page.getByLabel('Киев Work.ua До, лет', { exact: true }).fill('60');
  await page.getByRole('link', { name: 'Обработка резюме' }).click();
  await expect(page.getByRole('dialog')).toContainText(
    'Изменения возраста и источников ещё не сохранены',
  );
  await page.getByRole('button', { name: 'Остаться', exact: true }).click();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('cities.update', 'loading');
  });
  await page
    .getByRole('button', { name: 'Сохранить настройки', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Сохраняем…', exact: true }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Дождитесь сохранения');
  await expect(
    page.getByRole('button', { name: 'Уйти без сохранения' }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Остаться', exact: true }).click();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.release('cities.update');
  });
  await expect(page.getByRole('status')).toContainText('Настройки сохранены');
});
test('both themes remain usable across widths and mobile search has one labelled field', async ({
  page,
}) => {
  await page.goto('/admin/autoload');
  await expect(
    page.getByRole('rowheader', { name: 'Днепр', exact: true }),
  ).toBeVisible();
  for (const theme of ['light', 'dark']) {
    await page.evaluate(
      (theme) => (document.documentElement.dataset.theme = theme),
      theme,
    );
    for (const width of [360, 390, 768, 1024, 1920]) {
      await page.setViewportSize({ width, height: 844 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
      await expect(page.getByLabel('Город', { exact: true })).toHaveCount(1);
    }
  }
});

test('loading, failed read, offline and empty are distinct with a working retry', async ({
  page,
}) => {
  await page.goto('/admin/resumes');
  await expect(
    page.getByRole('link', { name: 'Настройки', exact: true }),
  ).toBeVisible();
  const openAutoload = async () => {
    await page.getByRole('link', { name: 'Настройки', exact: true }).click();
    await page
      .getByRole('button', { name: 'Автовыгрузка', exact: true })
      .click();
  };
  const scenario = async (value: string) =>
    page.evaluate(async (value) => {
      const p = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ p);
      runtime.mock.setScenario('cities.list', value);
    }, value);
  await scenario('loading');
  await openAutoload();
  await expect(page.getByLabel('Загрузка настроек')).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.release('cities.list');
  });
  await expect(
    page.getByRole('rowheader', { name: 'Днепр', exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Обработка резюме' }).click();
  await scenario('error');
  await openAutoload();
  await expect(
    page.getByText('Не удалось загрузить настройки', { exact: true }),
  ).toBeVisible();
  await scenario('offline');
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(page.getByText('Нет соединения', { exact: true })).toBeVisible();
  await scenario('empty');
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(
    page.getByText('Города ещё не добавлены', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Выбрать город' }).click();
  await expect(page.getByLabel('Город', { exact: true })).toBeFocused();
  await page.getByRole('link', { name: 'Обработка резюме' }).click();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    const original = runtime.services.cities.list;
    runtime.services.cities.list = async (q) => {
      await new Promise((r) => setTimeout(r, 200));
      return original(q);
    };
    runtime.mock.setScenario('cities.list', 'success');
  });
  await openAutoload();
  await expect(
    page.getByRole('rowheader', { name: 'Днепр', exact: true }),
  ).toBeVisible();
});
test('filter and write failures keep draft, reset restores the last save, create retries in dialog', async ({
  page,
}) => {
  await page.goto('/admin/autoload');
  await expect(page.getByLabel('Город', { exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('cities.create', 'error');
    runtime.mock.setScenario('cities.update', 'error');
  });
  await page.getByLabel('Город', { exact: true }).fill('zzz');
  await expect(page.getByRole('status')).toContainText('Города не найдены');
  await page.getByLabel('Город', { exact: true }).fill('');
  await expect(
    page.getByLabel('Киев Work.ua До, лет', { exact: true }),
  ).toBeEnabled();
  await page.getByLabel('Киев Work.ua До, лет', { exact: true }).fill('60');
  await page
    .getByRole('button', { name: 'Сохранить настройки', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText('Киев — не сохранено');
  await page.getByRole('button', { name: 'Сбросить изменения' }).click();
  await expect(
    page.getByLabel('Киев Work.ua До, лет', { exact: true }),
  ).toHaveValue('45');
  await page
    .getByRole('button', { name: 'Добавить город', exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Название города', { exact: true }).fill('Харьков');
  await dialog
    .getByRole('button', { name: 'Добавить город', exact: true })
    .click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(
    page.getByRole('rowheader', { name: 'Харьков', exact: true }),
  ).toHaveCount(0);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('cities.create', 'success');
  });
  await dialog
    .getByRole('button', { name: 'Добавить город', exact: true })
    .click();
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole('rowheader', { name: 'Харьков', exact: true }),
  ).toBeVisible();
});
