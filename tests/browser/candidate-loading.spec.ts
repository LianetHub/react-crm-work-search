import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
});

test('a visible candidate skeleton completes a full loading cycle', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app/candidates');
  await expect(page.locator('[data-candidate-row]').first()).toBeVisible();
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    const status = runtime.services.candidates.status;
    const note = runtime.services.candidates.note;
    runtime.services.candidates.status = async (id: number) => {
      await new Promise((resolve) => setTimeout(resolve, 350));
      return status(id);
    };
    runtime.services.candidates.note = async (id: number) => {
      await new Promise((resolve) => setTimeout(resolve, 350));
      return note(id);
    };
  });
  // Nearby warm covers the first three rows when nothing is selected on mobile.
  await page.locator('[data-candidate-row]').nth(3).getByRole('button').click();
  const skeleton = page.locator('[aria-busy="true"][aria-label="Загрузка"]');
  await expect(skeleton).toBeVisible();
  const shown = Date.now();
  await expect(
    page.getByRole('heading', { name: 'Алексей Бондарь', exact: true }),
  ).toBeVisible();
  expect(Date.now() - shown).toBeGreaterThanOrEqual(1300);
});

test('candidate panels size to their content instead of fixed minimum heights', async ({
  page,
}) => {
  await page.goto('/app/candidates?view=carousel&selected=1');
  const card = page.getByRole('region', {
    name: 'Карточка кандидата',
    exact: true,
  });
  await expect(card).toBeVisible();
  await expect(card.locator('article')).toHaveCSS('min-height', /^(auto|0px)$/);
  await expect(
    page.getByRole('complementary', { name: 'Работа с кандидатом' }),
  ).toHaveCSS('min-height', /^(auto|0px)$/);
});

test('carousel preloads its neighbour without marking it viewed and keeps the current card during a slow move', async ({
  page,
}) => {
  await page.goto('/app/subscriptions');
  await expect(
    page.getByRole('heading', { name: 'Мои подписки', exact: true }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    const status = runtime.services.candidates.status;
    const setStatus = runtime.services.candidates.setStatus;
    document.documentElement.dataset.prefetched = '';
    document.documentElement.dataset.statusWrites = '';
    runtime.services.candidates.status = async (id: number) => {
      document.documentElement.dataset.prefetched += `,${id}`;
      return status(id);
    };
    runtime.services.candidates.setStatus = async (
      id: number,
      next: string,
    ) => {
      document.documentElement.dataset.statusWrites += `,${id}`;
      return setStatus(id, next);
    };
  });
  await page.getByRole('link', { name: 'Кандидаты', exact: true }).click();
  await expect(page.locator('[data-candidate-preview]')).toBeVisible();
  await page.getByRole('radio', { name: 'Карусель', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Анна Коваленко', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.dataset.prefetched),
    )
    .toContain(',2');
  expect(
    await page.evaluate(() => document.documentElement.dataset.statusWrites),
  ).not.toContain(',2');
  // The list preview has the same heading; wait for carousel navigation itself.
  await expect(
    page.getByRole('button', { name: 'Следующий', exact: true }),
  ).toBeVisible();
  const fastStarted = Date.now();
  await page.getByRole('button', { name: 'Следующий', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Богдан Мельник', exact: true }),
  ).toBeVisible();
  expect(Date.now() - fastStarted).toBeLessThan(1000);
  await expect(
    page.locator('[aria-busy="true"][aria-label="Загрузка"]'),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Предыдущий', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Анна Коваленко', exact: true }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    const list = runtime.services.candidates.list;
    runtime.services.candidates.list = async (query: unknown) => {
      await new Promise((resolve) => setTimeout(resolve, 350));
      return list(query);
    };
  });
  await page.getByRole('button', { name: 'Следующий', exact: true }).click();
  const progress = page.getByRole('progressbar', { name: 'Загрузка данных' });
  await expect(progress).toBeVisible();
  const started = Date.now();
  await expect(
    page.getByRole('heading', { name: 'Анна Коваленко', exact: true }),
  ).toBeVisible();
  await expect(
    page.locator('[aria-busy="true"][aria-label="Загрузка"]'),
  ).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Богдан Мельник', exact: true }),
  ).toBeVisible();
  expect(Date.now() - started).toBeGreaterThanOrEqual(1300);
});

test('table pagination keeps its geometry while the loading bar completes its cycle', async ({
  page,
}) => {
  await page.goto('/app/subscriptions');
  await expect(
    page.getByRole('heading', { name: 'Мои подписки', exact: true }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    const list = runtime.services.candidates.list;
    runtime.services.candidates.list = async (query: { page: number }) => {
      if (query.page >= 2) {
        await new Promise((resolve) => setTimeout(resolve, 4000));
      }
      return list(query);
    };
  });
  await page.getByRole('link', { name: 'Кандидаты', exact: true }).click();
  const table = page.locator('[data-candidate-table]');
  await expect(page.locator('[data-candidate-row]').first()).toBeVisible();
  const before = await table.boundingBox();
  await page.getByRole('button', { name: 'Страница 2', exact: true }).click();
  const skeleton = page.locator('[data-page-skeleton]');
  await expect(skeleton).toBeVisible();
  await expect(skeleton.getByRole('progressbar')).toBeVisible();
  const shown = Date.now();
  await expect(skeleton).toHaveCount(0);
  expect(Date.now() - shown).toBeGreaterThanOrEqual(1300);
  const after = await table.boundingBox();
  expect(Math.abs(after!.height - before!.height)).toBeLessThan(2);
});
