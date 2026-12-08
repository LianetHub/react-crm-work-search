import { expect, test, type Page } from '@playwright/test';
async function login(page: Page, role = 'client') {
  await page.goto('/__dev/session');
  await page
    .getByRole('button', {
      name: role === 'admin' ? 'Войти как администратор' : 'Войти как клиент',
      exact: true,
    })
    .click();
  await expect(page.locator('[data-shell-topbar]')).toBeVisible();
}
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('crm-theme', 'light'));
});
test('role routes, aliases, reload and safe home', async ({ page }) => {
  await login(page);
  await page.goto('/client/candidates?source=work&city=dnipro');
  await expect(page).toHaveURL(
    /\/app\/candidates\?source=work&city=dnipro(?:&selected=3)?$/,
  );
  await expect(
    page.getByRole('heading', { name: /^Кандидаты / }),
  ).toBeVisible();
  await page.goto('/admin/accounts');
  await expect(
    page.getByRole('heading', { name: 'Нет доступа к этому разделу' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'В мой кабинет' }).click();
  await expect(page).toHaveURL(
    /\/app\/candidates(?:\?source=all&selected=1)?$/,
  );
  await page.goto('/missing');
  await expect(
    page.getByRole('heading', { name: 'Страница не найдена' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'В кабинет', exact: true }).click();
  await page
    .locator('[data-shell-sidebar]')
    .getByRole('button', { name: 'Выйти' })
    .click();
  await expect(page).toHaveURL(/\/login$/);
  await login(page, 'admin');
  for (const [label, url] of [
    ['Аккаунты', 'accounts'],
    ['Настройки', 'settings/telegram'],
    ['Статистика', 'statistics'],
    ['История действий', 'activity'],
    ['Добавить резюме', 'resumes/import'],
    ['Обработка резюме', 'resumes'],
  ]) {
    await page
      .locator('[data-shell-sidebar]')
      .getByRole('link', { name: label, exact: true })
      .click();
    await expect(page).toHaveURL(new RegExp('/admin/' + url + '$'));
  }
  await page.goto('/app/candidates');
  await expect(page.getByText('403', { exact: true })).toBeVisible();
});
test('collapse, keyboard labels, theme and support preserve location', async ({
  page,
}) => {
  await login(page);
  await page.goto('/app/candidates?source=robotaua&city=dnipro&selected=2');
  await page.getByRole('button', { name: 'Свернуть меню' }).click();
  await expect(page.locator('[data-shell-sidebar]')).toHaveCSS('width', '80px');
  await page
    .locator('[data-shell-sidebar]')
    .getByRole('link', { name: 'Кандидаты', exact: true })
    .focus();
  await expect(
    page
      .locator('[data-shell-sidebar]')
      .getByRole('link', { name: 'Кандидаты', exact: true }),
  ).toHaveAccessibleName('Кандидаты');
  await page.getByRole('switch', { name: 'Тёмная тема' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page).toHaveURL(/source=robotaua&city=dnipro&selected=2$/);
  await page.goto('/app/notifications');
  await expect(page.getByRole('link', { name: 'Помощь' })).toHaveAttribute(
    'href',
    'https://t.me/wertuy21775',
  );
  await page.reload();
  await expect(page.locator('[data-shell-sidebar]')).toHaveCSS('width', '80px');
});
test('below 1200 sidebar stays docked and expands over content', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('crm-sidebar', 'expanded'),
  );
  await login(page);
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.goto('/app/candidates');
  const rail = page.locator('aside[data-shell-sidebar]');
  await expect(rail).toHaveCSS('width', '80px');
  const content = page.locator('main.crm-main');
  const before = (await content.boundingBox())!;
  await page.getByRole('button', { name: 'Развернуть меню' }).click();
  const dialog = page.getByRole('dialog', { name: 'Меню кабинета' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS('width', '272px');
  const after = (await content.boundingBox())!;
  expect(after.x).toBe(before.x);
  expect(after.width).toBe(before.width);
  await expect(rail).toHaveCSS('width', '80px');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: 'Развернуть меню' }).click();
  await page
    .getByTestId('menu-overlay')
    .click({ position: { x: 900, y: 400 } });
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: 'Развернуть меню' }).click();
  await dialog.getByRole('link', { name: 'Мои подписки' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/\/app\/subscriptions$/);
  await expect(content).toBeVisible();
  expect(await content.boundingBox()).toMatchObject({
    x: before.x,
    width: before.width,
  });
});

test('mobile drawer traps focus, closes, scrolls and resets after resize', async ({
  page,
}) => {
  await login(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const trigger = page.getByRole('button', { name: 'Меню', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Меню кабинета' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS('width', '272px');
  await dialog.getByRole('button', { name: 'Выйти' }).focus();
  await page.keyboard.press('Tab');
  await expect(
    dialog.getByRole('button', { name: 'Закрыть меню' }),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page
    .getByTestId('menu-overlay')
    .click({ position: { x: 350, y: 400 } });
  await expect(dialog).toHaveCount(0);
  await trigger.click();
  await dialog.getByRole('link', { name: 'Мои подписки' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/\/app\/subscriptions$/);
  await trigger.click();
  await page.setViewportSize({ width: 1200, height: 800 });
  await expect(dialog).toHaveCount(0);
  await page.setViewportSize({ width: 360, height: 400 });
  await expect(dialog).toHaveCount(0);
  await trigger.click();
  await dialog.getByRole('button', { name: 'Выйти' }).scrollIntoViewIfNeeded();
  await expect(dialog.getByRole('button', { name: 'Выйти' })).toBeInViewport();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test('500 boundary retries and returns to own cabinet', async ({ page }) => {
  await login(page, 'admin');
  await page.goto('/__dev/crash');
  await expect(
    page.getByRole('heading', { name: 'Не удалось загрузить страницу' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Попробовать снова' }).click();
  await expect(
    page.getByRole('heading', { name: 'Не удалось загрузить страницу' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'В кабинет', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/resumes$/);
  await expect(page.locator('[data-shell-topbar]')).toBeVisible();
});
