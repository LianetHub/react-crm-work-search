import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
});

test('only positive status counts are shown and All clears only statuses', async ({
  page,
}) => {
  await page.goto('/app/subscriptions');
  await expect(
    page.getByRole('heading', { name: 'Мои подписки', exact: true }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    runtime.services.candidates.statusCounts = async () => ({
      kind: 'ok',
      data: { new: 0, viewed: 3, callback: 0 },
    });
  });
  await page.getByRole('link', { name: 'Кандидаты', exact: true }).click();
  const chips = page.getByRole('group', { name: 'Статусы кандидатов' });
  await expect(chips.getByRole('button')).toHaveCount(2);
  await expect(
    chips.getByRole('button', { name: 'Все', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await chips
    .getByRole('button', { name: 'Просмотрен 3', exact: true })
    .click();
  await expect(page).toHaveURL(/status=viewed/);
  await chips.getByRole('button', { name: 'Все', exact: true }).click();
  await expect(page).not.toHaveURL(/status=/);
});

test('nearby cards and next page are warmed without marking candidates viewed', async ({
  page,
}) => {
  await page.goto('/app/subscriptions');
  await expect(
    page.getByRole('heading', { name: 'Мои подписки', exact: true }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    const detail = runtime.services.candidates.detail;
    const status = runtime.services.candidates.status;
    const note = runtime.services.candidates.note;
    const write = runtime.services.candidates.setStatus;
    const list = runtime.services.candidates.list;
    const probe = {
      detailReads: [] as number[],
      statusReads: [] as number[],
      noteReads: [] as number[],
      writes: [] as number[],
      pages: [] as number[],
    };
    Object.assign(window, { candidateProbe: probe });
    runtime.services.candidates.detail = async (id: number) => {
      probe.detailReads.push(id);
      return detail(id);
    };
    runtime.services.candidates.status = async (id: number) => {
      probe.statusReads.push(id);
      return status(id);
    };
    runtime.services.candidates.note = async (id: number) => {
      probe.noteReads.push(id);
      return note(id);
    };
    runtime.services.candidates.setStatus = async (id: number, next: never) => {
      probe.writes.push(id);
      return write(id, next);
    };
    runtime.services.candidates.list = async (query: { page: number }) => {
      probe.pages.push(query.page);
      return list(query);
    };
  });
  await page.getByRole('link', { name: 'Кандидаты', exact: true }).click();
  const probe = () =>
    page.evaluate(() => Reflect.get(window, 'candidateProbe'));
  await expect
    .poll(async () => (await probe()).statusReads)
    .toEqual(expect.arrayContaining([1, 2, 3, 4]));
  await expect
    .poll(async () => (await probe()).noteReads)
    .toEqual(expect.arrayContaining([1, 2, 3, 4]));
  await expect.poll(async () => (await probe()).pages).toContain(2);
  expect((await probe()).writes.every((id: number) => id === 1)).toBe(true);
  const preview = page.getByRole('complementary', { name: 'Превью кандидата' });
  await expect(preview).toBeVisible();
  const beforeDetail = (await probe()).detailReads.filter(
    (id: number) => id === 2,
  ).length;
  const beforeStatus = (await probe()).statusReads.filter(
    (id: number) => id === 2,
  ).length;
  await page.locator('[data-candidate-row]').nth(1).getByRole('button').click();
  await expect(preview.getByRole('heading', { level: 2 })).toContainText(
    'Богдан Мельник',
  );
  expect(
    (await probe()).detailReads.filter((id: number) => id === 2),
  ).toHaveLength(beforeDetail);
  expect(
    (await probe()).statusReads.filter((id: number) => id === 2).length,
  ).toBeGreaterThanOrEqual(beforeStatus);
  await expect(page.getByLabel('Загрузка', { exact: true })).toHaveCount(0);
});

for (const theme of ['light', 'dark']) {
  test(
    'fields use borders and keyboard buttons retain focus visibility ' + theme,
    async ({ page }) => {
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      await page.goto('/app/candidates');
      const input = page.getByPlaceholder('Имя или должность');
      await input.click();
      await expect(input).toHaveCSS('outline-style', 'none');
      const accent = await page.evaluate(() => {
        const sample = document.createElement('span');
        sample.style.color = 'var(--color-accent)';
        document.body.append(sample);
        const color = getComputedStyle(sample).color;
        sample.remove();
        return color;
      });
      await expect(input).toHaveCSS('border-top-color', accent);
      const all = page
        .getByRole('group', { name: 'Статусы кандидатов' })
        .getByRole('button', { name: 'Все', exact: true });
      await all.click();
      await expect(all).toHaveCSS('outline-style', 'none');
      await all.focus();
      await page.keyboard.press('Tab');
      await expect(page.locator(':focus')).toHaveCSS('outline-style', 'solid');
      for (const width of [390, 1024, 1920]) {
        await page.setViewportSize({ width, height: 992 });
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
          .toBeLessThanOrEqual(width);
      }
    },
  );
}
