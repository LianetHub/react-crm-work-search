import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('crm-demo-session', 'admin');
    localStorage.setItem('crm-theme', 'light');
  });
});
test('password visibility preserves input and does not submit either form', async ({
  page,
}) => {
  for (const route of ['/admin/accounts/new', '/login']) {
    if (route === '/login')
      await page.addInitScript(() =>
        sessionStorage.removeItem('crm-demo-session'),
      );
    await page.goto(route);
    const input = page.getByLabel('Пароль', { exact: true });
    await input.fill('Demo-password-123');
    await expect(input).toHaveAttribute('type', 'password');
    const eye = page.getByRole('button', {
      name: 'Показать пароль',
      exact: true,
    });
    await eye.focus();
    await page.keyboard.press('Enter');
    await expect(input).toHaveAttribute('type', 'text');
    await expect(input).toHaveValue('Demo-password-123');
    await page
      .getByRole('button', { name: 'Скрыть пароль', exact: true })
      .click();
    await expect(input).toHaveAttribute('type', 'password');
    await expect(input).toHaveValue('Demo-password-123');
    await expect(page).toHaveURL(new RegExp(route + '$'));
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});
test('role indicator moves between segments and respects reduced motion', async ({
  page,
}) => {
  await page.goto('/admin/accounts/new');
  const group = page.getByRole('group', { name: 'Роль', exact: true }),
    indicator = group.locator('[data-sliding-indicator]');
  await expect(indicator).toBeVisible();
  const start = (await indicator.boundingBox())!.x;
  const result = await group.evaluate(async (el) => {
    const marker = el.querySelector('[data-sliding-indicator]')!;
    (el.querySelectorAll('button')[1] as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 90));
    const middle = marker.getBoundingClientRect().x;
    await new Promise((r) => setTimeout(r, 250));
    return { middle, end: marker.getBoundingClientRect().x };
  });
  expect(result.middle).toBeGreaterThan(start);
  expect(result.middle).toBeLessThan(result.end);
  await expect(
    group.getByRole('button', { name: 'Администратор', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(indicator).toHaveCSS('transition-duration', '0s');
});
test('theme interpolates colors, switches slide and logout turns red', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/admin/autoload');
  await expect(
    page.getByRole('heading', { name: 'Днепр', exact: true }),
  ).toBeVisible();
  const result = await page.evaluate(async () => {
    const before = getComputedStyle(document.body).backgroundColor;
    (
      document.querySelector(
        '[role=switch][aria-label="Тёмная тема"]',
      ) as HTMLButtonElement
    ).click();
    await new Promise((r) => setTimeout(r, 90));
    const middle = getComputedStyle(document.body).backgroundColor;
    await new Promise((r) => setTimeout(r, 250));
    return {
      before,
      middle,
      after: getComputedStyle(document.body).backgroundColor,
    };
  });
  expect(result.middle).not.toBe(result.before);
  expect(result.middle).not.toBe(result.after);
  const toggle = page.getByRole('switch', {
    name: 'Днепр Work.ua',
    exact: true,
  });
  const thumb = toggle.locator('span').last();
  const before = await thumb.evaluate((e) => e.getBoundingClientRect().x);
  await toggle.click();
  await expect
    .poll(() => thumb.evaluate((e) => e.getBoundingClientRect().x))
    .not.toBe(before);
  await expect(thumb).toHaveCSS('transition-duration', '0.22s');
  const logout = page.getByRole('button', { name: 'Выйти', exact: true });
  await logout.hover();
  const danger = await page.evaluate(() =>
    getComputedStyle(document.documentElement)
      .getPropertyValue('--color-danger')
      .trim(),
  );
  await expect
    .poll(() =>
      logout.evaluate((e, color) => {
        const probe = document.createElement('span');
        probe.style.color = color;
        document.body.append(probe);
        const match =
          getComputedStyle(e).color === getComputedStyle(probe).color;
        probe.remove();
        return match;
      }, danger),
    )
    .toBe(true);
  const name = page
    .locator('[data-shell-topbar]')
    .getByText('Демо администратор', { exact: true });
  expect(await name.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(thumb).toHaveCSS('transition-duration', '0s');
});
test('calendar and forward action icons have the requested order; empty range is omitted', async ({
  page,
}) => {
  await page.goto('/admin/activity');
  const next = page.getByRole('button', { name: 'Следующие события' });
  await expect(next).toBeVisible();
  expect(
    await next.evaluate((e) => {
      const icon = e.querySelector('svg')?.getBoundingClientRect(),
        label = e
          .querySelector('[class*="button__label"]')
          ?.getBoundingClientRect();
      return Boolean(icon && label && icon.left >= label.right);
    }),
  ).toBe(true);
  const period = page.getByRole('button', { name: 'Выбрать период' });
  await expect(period.locator('svg')).toHaveCount(1);
  await period.click();
  await expect(page.locator('div[class*="calendar__selected"]')).toHaveCount(1);
  await expect(
    page.locator('div[class*="calendar__selected"]').first(),
  ).toBeHidden();
  const back = page.getByRole('button', { name: /Предыдущий месяц/ }),
    forward = page.getByRole('button', { name: /Следующий месяц/ });
  expect(
    await back.evaluate((e) => e.firstElementChild?.tagName.toLowerCase()),
  ).toBe('svg');
  expect(
    await forward.evaluate((e) => e.lastElementChild?.tagName.toLowerCase()),
  ).toBe('svg');
  await page
    .getByRole('gridcell', { name: '1 декабря 2026', exact: true })
    .click();
  await expect(page.getByText('Период', { exact: true })).toBeVisible();
});
for (const width of [390, 1920])
  test(
    'loading keeps filters and metrics in place at ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 1080 });
      for (const name of ['queue', 'accounts', 'statistics', 'activity']) {
        const path = '/__dev/' + name + '-fixture';
        await page.goto(
          path + '?state=' + (name === 'accounts' ? 'list' : 'ready'),
        );
        await page.evaluate(() => document.fonts.ready);
        const section = page.locator(
          '[data-' + (name === 'queue' ? 'queue' : name) + ']',
        );
        await expect(section).toBeVisible();
        const heading = await section.locator('header').boundingBox();
        const readyFilter = await section
          .getByRole('button')
          .first()
          .boundingBox();
        const tableArea =
          width >= 1024
            ? await section.locator('[class*=tableViewport]').boundingBox()
            : null;
        await page.goto(path + '?state=loading');
        await page.evaluate(() => document.fonts.ready);
        await expect(
          section.locator('[aria-busy=true]:visible').first(),
        ).toBeVisible();
        expect((await section.locator('header').boundingBox())!.y).toBe(
          heading!.y,
        );
        expect(
          (await section.getByRole('button').first().boundingBox())!.y,
        ).toBe(readyFilter!.y);
        if (tableArea) {
          const loadingArea = await section
            .locator('[class*=tableViewport]')
            .boundingBox();
          expect(loadingArea!.y).toBe(tableArea.y);
          expect(loadingArea!.height).toBe(tableArea.height);
        }
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
    },
  );
test('admin tables fill their panels at Full HD', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  for (const route of [
    '/admin/resumes',
    '/admin/accounts',
    '/admin/statistics',
    '/admin/activity',
  ]) {
    await page.goto(route);
    const table = page.locator('table:not([aria-busy])').first();
    await expect(table).toBeVisible();
    const sizes = await table.evaluate((e) => ({
      table: e.getBoundingClientRect().width,
      panel: e.parentElement!.getBoundingClientRect().width,
    }));
    expect(sizes.table).toBeGreaterThan(1450);
    expect(sizes.panel - sizes.table).toBeLessThanOrEqual(50);
  }
});

test('initial application skeleton fits a narrow viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 844 });
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/src/dev/statistics-fixture.tsx*', async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto('/__dev/statistics-fixture?state=loading', {
    waitUntil: 'domcontentloaded',
  });
  try {
    await expect(
      page.getByRole('status', { name: 'Загрузка приложения' }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
  } finally {
    release();
  }
  await expect(page.locator('[data-statistics]')).toBeVisible();
});
