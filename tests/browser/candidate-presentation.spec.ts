import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
});

test('demo candidates show a local photo and consistent initials in list, preview and card', async ({
  page,
}) => {
  await page.goto('/app/candidates');
  await expect(
    page.getByRole('heading', { name: 'Кандидаты 240', exact: true }),
  ).toBeVisible();
  const rows = page.locator('[data-candidate-row]');
  await expect
    .poll(() =>
      rows
        .first()
        .locator('img')
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(rows.nth(1).locator('[data-candidate-avatar]')).toHaveText('БМ');
  await rows.nth(1).getByRole('button').click();
  await expect(
    page.locator('[data-candidate-preview] [data-candidate-avatar]'),
  ).toHaveText('БМ');
  await page.goto('/app/candidates/2');
  await expect(page.locator('[data-candidate-avatar]')).toHaveText('БМ');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app/candidates');
  await expect(
    page.locator('[data-candidate-row]').first().locator('img'),
  ).toBeVisible();
  await expect(
    page
      .locator('[data-candidate-row]')
      .nth(1)
      .locator('[data-candidate-avatar]'),
  ).toHaveText('БМ');
});

test('a failed portrait falls back to initials instead of a broken image', async ({
  page,
}) => {
  await page.route('**/design/candidates/anna.png', (route) => route.abort());
  await page.goto('/app/candidates/1');
  await expect(page.locator('[data-candidate-avatar]')).toHaveText('АК');
  await expect(page.locator('[data-candidate-avatar] img')).toHaveCount(0);
  await page.goto('/app/candidates/24');
  await expect(page.locator('[data-candidate-avatar]')).toHaveText('ИС');
});

test('candidate rows respond to hover in both themes and preserve selection', async ({
  page,
}) => {
  await page.goto('/app/candidates');
  const rows = page.locator('[data-candidate-row] button');
  await expect(rows.first()).toHaveAttribute('aria-pressed', 'true');
  for (const theme of ['light', 'dark']) {
    await page.evaluate(
      (theme) => (document.documentElement.dataset.theme = theme),
      theme,
    );
    await page.mouse.move(0, 0);
    const normal = await rows
      .nth(1)
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    await rows.nth(1).hover();
    await expect
      .poll(() =>
        rows.nth(1).evaluate((el) => getComputedStyle(el).backgroundColor),
      )
      .not.toBe(normal);
    await expect(rows.first()).toHaveAttribute('aria-pressed', 'true');
  }
});
