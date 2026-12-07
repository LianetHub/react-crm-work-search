import { expect, test } from '@playwright/test';

test('search debounces requests and clears without restoring pending text', async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
  await page.goto('/app/candidates');
  await expect(page.locator('[data-candidate-preview]')).toBeVisible();
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    const list = runtime.services.candidates.list;
    document.documentElement.dataset.searches = '[]';
    runtime.services.candidates.list = async (query: { q?: string }) => {
      const searches = JSON.parse(document.documentElement.dataset.searches!);
      searches.push(query.q ?? '');
      document.documentElement.dataset.searches = JSON.stringify(searches);
      return list(query);
    };
  });
  const search = page.getByRole('textbox', { name: 'Поиск кандидатов' });
  const clear = page.getByRole('button', { name: 'Очистить поиск' });
  await expect(clear).toHaveCount(0);
  await search.pressSequentially('Анна', { delay: 50 });
  expect(
    await page.evaluate(() =>
      JSON.parse(document.documentElement.dataset.searches!),
    ),
  ).toEqual([]);
  await expect(page).toHaveURL(/q=/);
  await expect
    .poll(() =>
      page.evaluate(() =>
        JSON.parse(document.documentElement.dataset.searches!),
      ),
    )
    .toEqual(['Анна']);
  await search.fill('Богдан');
  await clear.click();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await expect(clear).toHaveCount(0);
  await expect(page).not.toHaveURL(/q=/);
  expect(
    await page.evaluate(() =>
      JSON.parse(document.documentElement.dataset.searches!),
    ),
  ).not.toContain('Богдан');
});
