import { expect, test } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'admin'),
  );
});
const work = 'https://www.work.ua/resumes/1234567/';
test('import previews without writing, retries a failed confirmation and opens a persistent readonly record', async ({
  page,
}) => {
  await page.goto('/admin/resumes/import');
  await expect(page.getByLabel('Прямая ссылка на резюме')).toBeVisible();
  const importsBefore = await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    return (
      await runtime.services.audit.list({
        page: 1,
        pageSize: 100,
        event: 'resume.import',
      })
    ).data.count;
  });
  await page.getByLabel('Прямая ссылка на резюме').fill(work);
  await page
    .getByRole('button', { name: 'Загрузить данные', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Данные загружены', exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const p = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ p);
      return (
        await runtime.services.audit.list({
          page: 1,
          pageSize: 100,
          event: 'resume.import',
        })
      ).data.count;
    }),
  ).toBe(importsBefore);
  await page
    .getByRole('button', { name: 'Добавить резюме в базу', exact: true })
    .click();
  await expect(page.getByLabel('Телефон кандидата')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await page.getByLabel('Телефон кандидата').fill('+380 67 123 45 67');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('import.importResume', 'error');
  });
  await page
    .getByRole('button', { name: 'Добавить резюме в базу', exact: true })
    .click();
  await expect(
    page.getByText('Не удалось добавить резюме', { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('Телефон кандидата')).toHaveValue(
    '+380 67 123 45 67',
  );
  expect(
    await page.evaluate(async () => {
      const p = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ p);
      return (
        await runtime.services.audit.list({
          page: 1,
          pageSize: 100,
          event: 'resume.import',
        })
      ).data.count;
    }),
  ).toBe(importsBefore);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('import.importResume', 'success');
  });
  await page
    .getByRole('button', { name: 'Повторить добавление', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Открыть резюме', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Просмотр резюме', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Одобрить резюме', exact: true }),
  ).toHaveCount(0);
  await expect(page.getByText('+380671234567', { exact: true })).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const p = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ p);
      return (
        await runtime.services.audit.list({
          page: 1,
          pageSize: 100,
          event: 'resume.import',
        })
      ).data.count;
    }),
  ).toBe(importsBefore + 1);
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Просмотр резюме', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'К импорту', exact: true }).click();
  await expect(page).toHaveURL(/resumes\/import$/);
});
test('Robota.ua uses the same flow and a concurrent exact duplicate opens the existing record', async ({
  page,
}) => {
  await page.goto('/admin/resumes/import');
  await page
    .getByLabel('Прямая ссылка на резюме')
    .fill('https://robota.ua/candidates/1234567');
  await page
    .getByRole('button', { name: 'Загрузить данные', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Загружено из Robota.ua' }),
  ).toBeVisible();
  await page.getByLabel('Телефон кандидата').fill('+380 67 123 45 67');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    const old = (await runtime.services.moderation.detail(102)).data;
    runtime.mock.addQueueCandidate({ ...old, id: 701, externalId: '1234567' });
    await runtime.services.moderation.skip(701, 0);
  });
  await page
    .getByRole('button', { name: 'Добавить резюме в базу', exact: true })
    .click();
  await expect(
    page.getByText('Резюме уже есть в базе', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Открыть существующее', exact: true })
    .click();
  await expect(page).toHaveURL(/resumes\/701/);
  await expect(page.getByText('Пропущено', { exact: true })).toBeVisible();
});
test('source errors, missing records and invalid addresses preserve the URL for correction', async ({
  page,
}) => {
  await page.goto('/admin/resumes/import');
  await page
    .getByLabel('Прямая ссылка на резюме')
    .fill('https://evil.test/resumes/1');
  await page
    .getByRole('button', { name: 'Загрузить данные', exact: true })
    .click();
  await expect(page.getByLabel('Прямая ссылка на резюме')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await page
    .getByLabel('Прямая ссылка на резюме')
    .fill('https://work.ua/resumes/999999999/');
  await page
    .getByRole('button', { name: 'Загрузить данные', exact: true })
    .click();
  await expect(
    page.getByText('Резюме не найдено', { exact: true }),
  ).toBeVisible();
  await page.getByLabel('Прямая ссылка на резюме').fill(work);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('import.preview', 'offline');
  });
  await page
    .getByRole('button', { name: 'Загрузить данные', exact: true })
    .click();
  await expect(page.getByText('Нет соединения', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Прямая ссылка на резюме')).toHaveValue(work);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('import.preview', 'success');
  });
  await page
    .getByRole('button', { name: 'Повторить загрузку', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Данные загружены' }),
  ).toBeVisible();
});
test('changed links cannot publish the old preview and leaving or replacing a phone draft confirms', async ({
  page,
}) => {
  await page.goto('/admin/resumes/import');
  await page.getByLabel('Прямая ссылка на резюме').fill(work);
  await page
    .getByRole('button', { name: 'Загрузить данные', exact: true })
    .click();
  await page.getByLabel('Телефон кандидата').fill('+380 67 123 45 67');
  await page
    .getByLabel('Прямая ссылка на резюме')
    .fill('https://robota.ua/candidates/1234567');
  await expect(
    page.getByRole('button', { name: 'Добавить резюме в базу', exact: true }),
  ).toBeDisabled();
  await page
    .getByRole('button', { name: 'Загрузить данные', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Остаться', exact: true }).click();
  await expect(page.getByLabel('Телефон кандидата')).toHaveValue(
    '+380 67 123 45 67',
  );
  await page
    .getByRole('button', { name: 'Загрузить данные', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Выйти без сохранения', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Загружено из Robota.ua' }),
  ).toBeVisible();
  await expect(page.getByLabel('Телефон кандидата')).toHaveValue('');
  await page
    .getByRole('link', { name: 'Обработка резюме', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page
    .getByRole('button', { name: 'Выйти без сохранения', exact: true })
    .click();
  await expect(page).toHaveURL(/resumes$/);
});
test('pending confirmation blocks duplicates, navigation and logout until the result is known', async ({
  page,
}) => {
  await page.goto('/admin/resumes/import');
  await page.getByLabel('Прямая ссылка на резюме').fill(work);
  await page
    .getByRole('button', { name: 'Загрузить данные', exact: true })
    .click();
  await page.getByLabel('Телефон кандидата').fill('+380 67 123 45 67');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('import.importResume', 'loading');
  });
  await page
    .getByRole('button', { name: 'Добавить резюме в базу', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Добавить резюме в базу', exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Отменить', exact: true }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Дождитесь сохранения');
  await expect(
    page.getByRole('button', { name: 'Выйти без сохранения', exact: true }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Остаться', exact: true }).click();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.release('import.importResume');
  });
  await expect(
    page.getByRole('button', { name: 'Открыть резюме', exact: true }),
  ).toBeVisible();
});
test('mobile import handles both themes and long or missing source data without overflow', async ({
  page,
}) => {
  await page.goto('/admin/resumes/import');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    const item = (
      await runtime.services.import.preview(
        'https://www.work.ua/resumes/1234567/',
      )
    ).data.candidate;
    runtime.mock.setImportFixture({
      ...item,
      fullName: 'Очень длинное демонстрационное имя '.repeat(5),
      experience: 'Подробный опыт '.repeat(70),
      photoUrl: null,
      originalUrl: null,
      education: 'Образование '.repeat(10),
    });
  });
  await page.getByLabel('Прямая ссылка на резюме').fill(work);
  await page
    .getByRole('button', { name: 'Загрузить данные', exact: true })
    .click();
  for (const theme of ['light', 'dark'])
    for (const width of [360, 390, 768, 1024, 1920]) {
      await page.evaluate((t) => {
        document.documentElement.dataset.theme = t;
      }, theme);
      await page.setViewportSize({ width, height: 844 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
      await expect(
        page.getByRole('button', {
          name: 'Добавить резюме в базу',
          exact: true,
        }),
      ).toBeVisible();
    }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel('Телефон кандидата').fill('+380 67 123 45 67');
  await page
    .getByRole('button', { name: 'Добавить резюме в базу', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Открыть резюме', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Просмотр резюме' }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});
test('unavailable API preview explains the limitation and does not display fabricated data', async ({
  page,
}) => {
  await page.goto('/admin/resumes/import');
  await page.getByLabel('Прямая ссылка на резюме').fill(work);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.services.import.preview = async () => ({
      kind: 'unavailable',
      capability: 'A08',
      reason: 'Предпросмотр ещё не подключён',
    });
  });
  await page
    .getByRole('button', { name: 'Загрузить данные', exact: true })
    .click();
  await expect(
    page.getByText('Импорт пока недоступен на сервере', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Добавить резюме в базу', exact: true }),
  ).toHaveCount(0);
  await expect(page.getByLabel('Прямая ссылка на резюме')).toHaveValue(work);
});
