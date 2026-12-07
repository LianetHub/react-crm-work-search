import { expect, test } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'admin'),
  );
});

test('queue source/status URL, shared skipped list, refresh and return history', async ({
  page,
}) => {
  await page.goto('/admin/resumes');
  await expect(
    page.getByRole('heading', { name: 'Обработка резюме', exact: true }),
  ).toBeVisible();
  await expect(page.locator('[data-queue-row]')).toHaveCount(2);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    await runtime.services.moderation.skip(101, 0);
  });
  await page.getByRole('button', { name: /^Пропущены/ }).click();
  await expect(page).toHaveURL(/status=skipped/);
  await expect(page.locator('[data-queue-row]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Work.ua', exact: true }).click();
  await expect(page).toHaveURL(/source=work.*status=skipped/);
  await page
    .getByRole('button', { name: 'Открыть и обработать', exact: true })
    .click();
  await expect(page).toHaveURL(
    /\/admin\/resumes\/101\?source=work&status=skipped/,
  );
  await page.goBack();
  await expect(page.locator('[data-queue-row]')).toHaveCount(1);
  await page.reload();
  await expect(page).toHaveURL(/source=work&status=skipped/);
  // Reload creates a fresh explicit demo; selected filters still survive.
  await expect(
    page.getByRole('button', { name: /^Пропущены/ }),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('purge recalculates changed composition, confirms again and never deletes approved resumes', async ({
  page,
}) => {
  await page.goto('/admin/resumes');
  await page
    .getByRole('button', { name: 'Очистить выгрузку', exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('2', { exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    const row = await runtime.services.moderation.detail(101);
    runtime.mock.addQueueCandidate({ ...row.data, id: 501 });
  });
  await dialog
    .getByRole('button', { name: 'Очистить выгрузку', exact: true })
    .click();
  await expect(dialog.getByText(/Состав изменился/)).toBeVisible();
  await expect(dialog.getByText('3', { exact: true })).toBeVisible();
  await dialog
    .getByRole('button', { name: 'Очистить выгрузку', exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByText('Очередь обработана', { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const p = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ p);
      return (await runtime.services.moderation.detail(1)).kind;
    }),
  ).toBe('ok');
});

test('purge pending prevents duplicate requests and premature closing', async ({
  page,
}) => {
  await page.goto('/admin/resumes');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.purge', 'loading');
  });
  await page
    .getByRole('button', { name: 'Очистить выгрузку', exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog
    .getByRole('button', { name: 'Очистить выгрузку', exact: true })
    .click();
  await expect(dialog.getByRole('button', { name: /Очищаем/ })).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.release('moderation.purge');
  });
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByText('Очередь обработана', { exact: true }),
  ).toBeVisible();
});

test('purge error reviews a fresh count before retry and unavailable contract never reports success', async ({
  page,
}) => {
  await page.goto('/admin/resumes');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.purge', 'error');
  });
  await page
    .getByRole('button', { name: 'Очистить выгрузку', exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog
    .getByRole('button', { name: 'Очистить выгрузку', exact: true })
    .click();
  await expect(
    page.getByText('Не удалось очистить выгрузку', { exact: true }),
  ).toBeVisible();
  await expect(page.locator('[data-queue-row]')).toHaveCount(2);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.purge', 'success');
    const row = await runtime.services.moderation.detail(101);
    runtime.mock.addQueueCandidate({ ...row.data, id: 502 });
  });
  await dialog.getByRole('button', { name: 'Повторить', exact: true }).click();
  await expect(dialog.getByText('3', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Отмена', exact: true }).click();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.services.moderation.previewPurge = async () => ({
      kind: 'unavailable',
      capability: 'A16',
      reason: 'Контракт очистки не подтверждён',
    });
  });
  await page
    .getByRole('button', { name: 'Очистить выгрузку', exact: true })
    .click();
  await expect(
    dialog.getByText('Контракт очистки не подтверждён'),
  ).toBeVisible();
  await expect(
    dialog.getByRole('button', { name: 'Очистить выгрузку', exact: true }),
  ).toBeDisabled();
});

test('four rows per page survive viewport changes, empty last page and source changes', async ({
  page,
}) => {
  await page.goto('/admin/resumes');
  await expect(page.locator('[data-queue-row]')).toHaveCount(2);
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    const row = await runtime.services.moderation.detail(101);
    for (let id = 510; id < 517; id++)
      runtime.mock.addQueueCandidate({
        ...row.data,
        id,
        fullName:
          'Очень длинное демонстрационное имя кандидата для проверки переноса',
        phone: null,
      });
  });
  await page.getByRole('button', { name: 'Work.ua', exact: true }).click();
  await expect(page.locator('[data-queue-row]')).toHaveCount(4);
  await page.getByRole('button', { name: 'Следующие', exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  for (const width of [360, 390, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
    await expect(page).toHaveURL(/page=2/);
    await expect(
      page
        .locator(width < 1024 ? '[data-queue-mobile-row]' : '[data-queue-row]')
        .filter({ visible: true }),
    ).toHaveCount(4);
  }
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    const result = await runtime.services.moderation.list({
      page: 2,
      pageSize: 4,
      source: 'work',
      accepted: false,
      skipped: false,
    });
    for (const row of result.data.items)
      await runtime.services.moderation.skip(row.id, 0);
  });
  await page.getByRole('button', { name: /^Пропущены/ }).click();
  await expect(page).toHaveURL(/status=skipped/);
  await expect(
    page.getByRole('button', { name: /^Пропущены/ }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-queue-row]').first()).toHaveAttribute(
    'data-queue-row',
    '513',
  );
  await page.goBack();
  await expect(page).not.toHaveURL(/page=2/);
  await expect(page.locator('[data-queue-row]')).toHaveCount(4);
  await page.getByRole('button', { name: 'Robota.ua', exact: true }).click();
  await expect(page.locator('[data-queue-row]')).toHaveCount(1);
});

test('offline queue retries and the empty skipped list retains filters', async ({
  page,
}) => {
  await page.goto('/admin/resumes');
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.list', 'offline');
  });
  await page.getByRole('button', { name: 'Work.ua', exact: true }).click();
  await expect(page.getByText('Нет соединения', { exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const p = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ p);
    runtime.mock.setScenario('moderation.list', 'success');
  });
  await page
    .getByRole('button', { name: 'Повторить загрузку', exact: true })
    .click();
  await expect(page.locator('[data-queue-row]')).toHaveCount(1);
  await page.getByRole('button', { name: /^Пропущены/ }).click();
  await expect(
    page.getByText('Нет пропущенных резюме', { exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/source=work&status=skipped/);
});
