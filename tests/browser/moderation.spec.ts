import { expect, test } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'admin'),
  );
});

test('direct review validates phone, retains it on error and advances only on successful approval', async ({
  page,
}) => {
  await page.goto('/admin/resumes/101?source=all&status=pending');
  await expect(
    page.getByRole('heading', { name: 'Решение администратора', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Контактный телефон').fill('+380 67 12');
  await page
    .getByRole('button', { name: 'Одобрить резюме', exact: true })
    .click();
  await expect(page.getByLabel('Контактный телефон')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await page.getByLabel('Контактный телефон').fill('+380 67 123 45 67');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.approve', 'error');
  });
  await page
    .getByRole('button', { name: 'Одобрить резюме', exact: true })
    .click();
  await expect(
    page.getByText('Решение не сохранено', { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('Контактный телефон')).toHaveValue(
    '+380 67 123 45 67',
  );
  await expect(page).toHaveURL(/resumes\/101/);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.approve', 'success');
  });
  await page
    .getByRole('button', { name: 'Повторить одобрение', exact: true })
    .click();
  await expect(page).toHaveURL(/resumes\/102\?source=all&status=pending/);
  await page.getByRole('button', { name: 'К очереди', exact: true }).click();
  await expect(page.locator('[data-queue-row]')).toHaveCount(1);
});

test('optional rejection comment survives cancel and failed request, then is journaled with trash', async ({
  page,
}) => {
  await page.goto('/admin/resumes/101?source=work&status=pending');
  await page.getByRole('button', { name: 'Отклонить', exact: true }).click();
  await page
    .getByLabel('Комментарий к решению, необязательно')
    .fill('Нужны другие условия');
  await page
    .getByRole('button', { name: 'Вернуться к резюме', exact: true })
    .click();
  await page.getByRole('button', { name: 'Отклонить', exact: true }).click();
  await expect(
    page.getByLabel('Комментарий к решению, необязательно'),
  ).toHaveValue('Нужны другие условия');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.reject', 'error');
  });
  await page
    .getByRole('button', { name: 'Отклонить резюме', exact: true })
    .click();
  await expect(
    page.getByText('Решение не сохранено', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByLabel('Комментарий к решению, необязательно'),
  ).toHaveValue('Нужны другие условия');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.reject', 'success');
  });
  await page.getByRole('button', { name: 'Повторить', exact: true }).click();
  await expect(page).toHaveURL('/admin/resumes?source=work&status=pending');
  await expect(
    page.getByText('Очередь обработана', { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const p = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ p);
      return (await runtime.services.moderation.detail(101)).data.isTrash;
    }),
  ).toBe(true);
});

test('skip is shared, supports from=skipped, retains return filters and updates counts', async ({
  page,
}) => {
  await page.goto('/admin/resumes/101?source=work&status=pending');
  await page.getByRole('button', { name: 'Пропустить', exact: true }).click();
  await expect(page).toHaveURL('/admin/resumes?source=work&status=pending');
  await page.getByRole('button', { name: /^Пропущены/ }).click();
  await page
    .getByRole('button', { name: 'Открыть и обработать', exact: true })
    .click();
  await expect(
    page.getByText('Резюме пропущено для последующей проверки', {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'К очереди', exact: true }).click();
  await expect(page).toHaveURL(/source=work&status=skipped/);
  await page.goto('/admin/resumes/101?source=work&from=skipped');
  await page.getByRole('button', { name: 'К очереди', exact: true }).click();
  await expect(page).toHaveURL(/source=work&status=skipped/);
});

test('stale decision shows processed conflict and cannot overwrite a concurrent skip', async ({
  page,
}) => {
  await page.goto('/admin/resumes/101?source=all&status=pending');
  await page.getByLabel('Контактный телефон').fill('+380671234567');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    await runtime.services.moderation.skip(101, 0);
  });
  await page
    .getByRole('button', { name: 'Одобрить резюме', exact: true })
    .click();
  await expect(
    page.getByText('Резюме уже обработано', { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const p = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ p);
      return (await runtime.services.moderation.detail(101)).data.acceptedAt;
    }),
  ).toBeNull();
  await page
    .getByRole('button', { name: 'К следующему резюме', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page
    .getByRole('button', { name: 'Выйти без сохранения', exact: true })
    .click();
  await expect(page).toHaveURL(/resumes\/102/);
});

test('draft navigation never publishes a decision; pending blocks repeat, navigation and close', async ({
  page,
}) => {
  await page.goto('/admin/resumes/101');
  await page.getByLabel('Контактный телефон').fill('+380671234567');
  await page.getByRole('button', { name: 'К очереди', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText(
    'решение по резюме не изменится',
  );
  await page.getByRole('button', { name: 'Остаться', exact: true }).click();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.approve', 'loading');
  });
  await page
    .getByRole('button', { name: 'Одобрить резюме', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Одобрить резюме', exact: true }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Дождитесь сохранения');
  await expect(
    page
      .getByRole('dialog')
      .getByRole('button', { name: 'Выйти без сохранения', exact: true }),
  ).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.release('moderation.approve');
  });
  await expect(page).toHaveURL(/resumes\/102/);
});

test('missing, offline retry and unavailable review do not show invented details', async ({
  page,
}) => {
  await page.goto('/admin/resumes/99999');
  await expect(
    page.getByText('Резюме не найдено', { exact: true }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.review', 'offline');
  });
  await page
    .getByRole('button', { name: 'К очереди', exact: true })
    .first()
    .click();
  await page
    .getByRole('button', { name: 'Открыть и обработать', exact: true })
    .first()
    .click();
  await expect(page.getByText('Нет соединения', { exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.review', 'success');
  });
  await page
    .getByRole('button', { name: 'Повторить загрузку', exact: true })
    .click();
  await expect(page.getByLabel('Контактный телефон')).toBeVisible();
});

test('mobile moderation and automatic duplicates remain usable across widths and both themes', async ({
  page,
}) => {
  await page.goto('/admin/resumes');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    const original = (await runtime.services.candidates.detail(1)).data;
    runtime.mock.receiveResume({
      ...original,
      id: 600,
      acceptedAt: null,
      experience: 'Обновление источника',
    });
  });
  await page
    .getByRole('button', { name: 'Открыть и обработать', exact: true })
    .first()
    .click();
  for (const width of [360, 390, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    for (const theme of ['light', 'dark']) {
      await page.evaluate(
        (theme) => (document.documentElement.dataset.theme = theme),
        theme,
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
    await expect(page.getByLabel('Контактный телефон')).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel('Контактный телефон').fill('+380671234567');
  await page.getByRole('button', { name: 'Отклонить', exact: true }).click();
  await page
    .getByLabel('Комментарий к решению, необязательно')
    .fill('Мобильный комментарий');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page
    .getByRole('button', { name: 'Вернуться к резюме', exact: true })
    .click();
  await page.getByRole('button', { name: 'К очереди', exact: true }).click();
  await page
    .getByRole('button', { name: 'Выйти без сохранения', exact: true })
    .click();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    const row = (await runtime.services.moderation.detail(101)).data;
    runtime.mock.receiveResume({
      ...row,
      id: 601,
      externalId: 'new-external',
      fullName:
        'Очень длинное имя кандидата для проверки адаптивной карточки и переноса',
      photoUrl: null,
      originalUrl: null,
      experience: 'Длинное описание '.repeat(100),
    });
  });
  await page
    .getByRole('button', { name: 'Открыть и обработать', exact: true })
    .first()
    .click();
  await page.evaluate(() => {
    history.pushState(
      {
        ...history.state,
        idx: (history.state?.idx ?? 0) + 1,
        key: 'test-auto',
      },
      '',
      '/admin/resumes/600?source=all&status=pending',
    );
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(
    page.getByText('Резюме обработано автоматически', { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.getByRole('button', { name: 'К очереди', exact: true }).click();
  await page.evaluate(() => {
    history.pushState(
      {
        ...history.state,
        idx: (history.state?.idx ?? 0) + 1,
        key: 'test-long',
      },
      '',
      '/admin/resumes/601',
    );
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(
    page.getByRole('heading', { name: /Очень длинное имя/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await expect(
    page.getByRole('button', { name: 'Оригинал недоступен', exact: true }),
  ).toBeDisabled();
});

test('unavailable review shows the real contract limitation without fabricated data', async ({
  page,
}) => {
  await page.goto('/admin/resumes');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.services.moderation.review = async () => ({
      kind: 'unavailable',
      capability: 'A06/A12',
      reason: 'Contract unavailable',
    });
  });
  await page
    .getByRole('button', { name: 'Открыть и обработать', exact: true })
    .first()
    .click();
  await expect(
    page.getByText('Модерация пока недоступна на сервере', { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('Контактный телефон')).toHaveCount(0);
});
