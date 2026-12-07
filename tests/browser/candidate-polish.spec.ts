import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('crm-demo-session', 'client');
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => {} },
      configurable: true,
    });
  });
});

test('candidate controls share the intended rows, save aligns with the note and chevrons rotate', async ({
  page,
}) => {
  await page.goto('/app/candidates');
  const preview = page.locator('[data-candidate-preview]');
  await expect(preview).toBeVisible();
  for (const width of [1024, 1586, 1920])
    for (const theme of ['light', 'dark']) {
      await page.setViewportSize({ width, height: 992 });
      await page.evaluate(
        (theme) => (document.documentElement.dataset.theme = theme),
        theme,
      );
      const search = await page.getByLabel('Поиск кандидатов').boundingBox();
      const city = page.getByRole('combobox', { name: 'Город', exact: true });
      const cityBox = await city.boundingBox();
      expect(search!.height).toBe(cityBox!.height);
      expect(search!.y).toBe(cityBox!.y);
      const sources = page.getByRole('radiogroup', { name: 'Источники' });
      const view = page.getByRole('radiogroup', { name: 'Вид кандидатов' });
      const statuses = page.getByRole('group', { name: 'Статусы кандидатов' });
      const sourceBox = (await sources.boundingBox())!;
      const viewBox = (await view.boundingBox())!;
      expect(
        Math.abs(
          sourceBox.y + sourceBox.height / 2 - (viewBox.y + viewBox.height / 2),
        ),
      ).toBeLessThan(1);
      expect((await statuses.boundingBox())!.y).toBeGreaterThan(viewBox.y);
      await expect(statuses.getByRole('button')).toHaveCount(23);
      const note = await preview.getByRole('textbox').boundingBox();
      const save = await preview
        .getByRole('button', { name: 'Сохранить', exact: true })
        .boundingBox();
      if (width <= 1450) {
        expect(save!.y).toBeGreaterThan(note!.y + note!.height - 1);
      } else {
        expect(Math.abs(note!.y - save!.y)).toBeLessThan(1);
      }
      await city.click();
      await expect(city).toHaveAttribute('aria-expanded', 'true');
      const caret = city.locator('xpath=following-sibling::*[1]');
      await expect
        .poll(() =>
          caret.evaluate((el) =>
            getComputedStyle(el).transform.startsWith('matrix(-1'),
          ),
        )
        .toBe(true);
      const box = await caret.boundingBox();
      expect(
        Math.abs(box!.y + box!.height / 2 - cityBox!.y - cityBox!.height / 2),
      ).toBeLessThan(1);
      await city.press('Escape');
      await expect(city).toHaveAttribute('aria-expanded', 'false');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
});

test('pagination retains preview and geometry, holds a slow skeleton and skips it for cache hits', async ({
  page,
}) => {
  await page.goto('/app/candidates');
  await expect(page.locator('[data-candidate-preview]')).toBeVisible();
  // Change only the test transport latency, keeping the real list hook and cache.
  await page.evaluate(async () => {
    const { runtime } = await import('/src/app/runtime.ts');
    const list = runtime.services.candidates.list;
    runtime.services.candidates.list = async (query) => {
      if (query.page === 2)
        await new Promise((resolve) => setTimeout(resolve, 1000));
      return list(query);
    };
  });
  const table = page.locator('[data-candidate-table]');
  const height = await table.evaluate(
    (el) => el.getBoundingClientRect().height,
  );
  await page.getByRole('button', { name: 'Страница 2', exact: true }).click();
  const skeleton = page.locator('[data-page-skeleton]');
  await expect(skeleton).toBeVisible();
  const started = Date.now();
  await expect(page.locator('[data-candidate-preview]')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Вперёд', exact: true }),
  ).toBeDisabled();
  expect(await table.evaluate((el) => el.getBoundingClientRect().height)).toBe(
    height,
  );
  await expect(skeleton).toHaveCount(0);
  expect(Date.now() - started).toBeGreaterThan(650);
  expect(await table.evaluate((el) => el.getBoundingClientRect().height)).toBe(
    height,
  );
  await expect(page.locator('[data-candidate-row]').first()).toContainText(
    'Дмитрий Савченко',
  );
  await page.evaluate(() => {
    (window as any).pageSkeletons = 0;
    new MutationObserver(() => {
      if (document.querySelector('[data-page-skeleton]'))
        (window as any).pageSkeletons++;
    }).observe(document.body, { subtree: true, childList: true });
  });
  await page.getByRole('button', { name: 'Страница 1', exact: true }).click();
  await expect(page.locator('[data-candidate-row]').first()).toContainText(
    'Анна Коваленко',
  );
  expect(await page.evaluate(() => (window as any).pageSkeletons)).toBe(0);
  await expect(page.locator('[data-candidate-preview]')).toContainText(
    'Анна Коваленко',
  );
});

test('copy notifications stack, close separately and successes expire across candidate views', async ({
  page,
}) => {
  for (const path of [
    '/app/candidates',
    '/app/candidates/1',
    '/app/candidates?view=carousel&selected=1',
  ]) {
    await page.goto(path);
    const copy = page.getByTitle('Скопировать телефон', { exact: true });
    await expect(copy).toBeVisible();
    await copy.click();
    await copy.click();
    const stack = page.getByRole('region', { name: 'Уведомления действий' });
    await expect(
      stack.getByText('Номер телефона скопирован', { exact: true }),
    ).toHaveCount(2);
    const messages = stack.getByRole('status');
    await expect
      .poll(async () => {
        const a = await messages.nth(0).boundingBox(),
          b = await messages.nth(1).boundingBox();
        return b!.y - a!.y - a!.height;
      })
      .toBeGreaterThanOrEqual(10);
    await stack
      .getByRole('button', { name: 'Закрыть уведомление' })
      .first()
      .click();
    await expect(
      stack.getByText('Номер телефона скопирован', { exact: true }),
    ).toHaveCount(1);
    await expect(stack).toHaveCount(0, { timeout: 6500 });
  }
});

test('mobile pagination keeps card height and copy failure remains dismissible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app/candidates');
  await expect(page.locator('[data-candidate-row]')).toHaveCount(5);
  await page.evaluate(async () => {
    const { runtime } = await import('/src/app/runtime.ts');
    const list = runtime.services.candidates.list;
    runtime.services.candidates.list = async (query) => {
      if (query.page === 2)
        await new Promise((resolve) => setTimeout(resolve, 1000));
      return list(query);
    };
  });
  const height = await page
    .locator('[data-candidate-row]')
    .first()
    .locator('..')
    .evaluate((el) => el.getBoundingClientRect().height);
  await page.getByRole('button', { name: 'Следующие', exact: true }).click();
  await expect(page.locator('[data-page-skeleton]')).toBeVisible();
  expect(
    await page
      .locator('[data-candidate-row]')
      .first()
      .locator('..')
      .evaluate((el) => el.getBoundingClientRect().height),
  ).toBe(height);
  await expect(page.locator('[data-page-skeleton]')).toHaveCount(0);
  await page.goto('/app/candidates/1');
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('denied');
        },
      },
      configurable: true,
    }),
  );
  await page.getByTitle('Скопировать телефон', { exact: true }).click();
  const stack = page.getByRole('region', { name: 'Уведомления действий' });
  await expect(stack).toContainText('Не удалось скопировать');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await stack.getByRole('button', { name: 'Закрыть уведомление' }).click();
  await expect(stack).toHaveCount(0);
});
