import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
  await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
  await page.addInitScript(() => localStorage.setItem('crm-theme', 'light'));
  await page.goto('/__dev/ui-kit');
});
test('four-pixel field/button geometry and real local Onest weights', async ({
  page,
}) => {
  const field = page.locator('[data-kit="field"]');
  await expect(field.locator('input')).toHaveCSS('height', '48px');
  await expect(field.locator('input')).toHaveCSS('padding-left', '16px');
  await expect(field).toHaveCSS('height', '76px');
  await expect(field.locator('label')).toHaveCSS('font-size', '16px');
  await expect(page.locator('[data-kit="button"] button')).toHaveCSS(
    'font-size',
    '16px',
  );
  expect(
    await page.evaluate(async () => {
      await document.fonts.load('600 16px Onest');
      return [...document.fonts].some(
        (f) =>
          f.family === 'Onest' &&
          f.status === 'loaded' &&
          f.weight === '100 900',
      );
    }),
  ).toBe(true);
});
test('dialog traps Tab and Escape restores trigger focus', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Открыть диалог' });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const buttons = dialog.getByRole('button');
  await buttons.last().focus();
  await page.keyboard.press('Tab');
  await expect(buttons.first()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(buttons.last()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
test('switch, select and calendar are operable from the keyboard', async ({
  page,
}) => {
  const toggle = page.getByRole('switch', { name: 'Автовыгрузка' });
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(toggle).not.toBeChecked();
  await page.keyboard.press('Space');
  await expect(toggle).toBeChecked();
  const select = page.getByRole('combobox', { name: 'Название' });
  await select.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(select).toHaveText('Другое');
  await expect(select).toHaveAttribute('aria-expanded', 'false');
  await select.click();
  await page.keyboard.press('Escape');
  await expect(select).toBeFocused();
  await expect(select).toHaveAttribute('aria-expanded', 'false');
  const second = page.getByRole('gridcell', {
    name: '2 декабря 2026',
    exact: true,
  });
  await second.focus();
  await page.keyboard.press('ArrowRight');
  const third = page.getByRole('gridcell', {
    name: '3 декабря 2026',
    exact: true,
  });
  await expect(third).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(third).toHaveAttribute('aria-selected', 'true');
  await expect(
    page.getByRole('button', { name: 'Сохранение…' }),
  ).toBeDisabled();
  const date = page.getByRole('textbox', { name: 'Дата', exact: true });
  await date.fill('05.12.2026');
  await date.press('Enter');
  await expect(
    page.getByRole('gridcell', { name: '5 декабря 2026', exact: true }),
  ).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'Вперёд', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Страница 2', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  await page.getByRole('combobox', { name: 'Показывать по:' }).click();
  await page.getByRole('option', { name: '20', exact: true }).click();
  await expect(
    page.getByRole('combobox', { name: 'Показывать по:' }),
  ).toHaveText('20');
});
test('note grows with content and can be resized with pointer or keyboard', async ({
  page,
}) => {
  const input = page.getByRole('textbox', { name: 'Текст заметки' });
  await expect(input).toHaveCSS('height', '80px');
  await input.fill('Строка\n'.repeat(12));
  expect((await input.boundingBox())!.height).toBeGreaterThan(240);
  await input.fill('Краткая заметка');
  await expect(input).toHaveCSS('height', '80px');
  const handle = page.getByRole('button', { name: 'Изменить высоту заметки' });
  await handle.focus();
  await page.keyboard.press('ArrowDown');
  await expect(input).toHaveCSS('height', '100px');
  const box = (await handle.boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + 10, box.y + 50);
  await page.mouse.up();
  await expect(input).toHaveCSS('height', '140px');
});
test('pending action preserves its name and geometry while hiding the caption', async ({
  page,
}) => {
  const action = page.locator('[data-kit="button"] button');
  const before = await action.boundingBox();
  await action.click();
  await expect(action).toBeDisabled();
  await expect(action).toHaveAccessibleName('Действие');
  await expect(action).toHaveAttribute('aria-busy', 'true');
  expect(await action.boundingBox()).toEqual(before);
  await expect(action.locator('span').first()).toHaveCSS(
    'visibility',
    'hidden',
  );
  await expect(action.locator('span').last()).toHaveCSS('width', '24px');
});
for (const theme of ['light', 'dark'])
  test(`@visual UI kit evidence ${theme}`, async ({ page }, testInfo) => {
    if (theme === 'dark')
      await page.getByRole('button', { name: 'Сменить тему' }).click();
    await page.evaluate(() => document.fonts.ready);
    await page.locator('h2').first().click();
    for (const component of await page.locator('[data-kit]').all())
      await component.screenshot({
        path: testInfo.outputPath(
          `${await component.getAttribute('data-kit')}-${theme}.png`,
        ),
        animations: 'disabled',
      });
    await page
      .getByRole('textbox', { name: 'Текст заметки' })
      .fill('Занята, попросила перезвонить через 15 минут.');
    await page.locator('h2').first().click();
    await page.locator('[data-kit="textarea"]').screenshot({
      path: testInfo.outputPath(`textarea-approved-${theme}.png`),
    });
    await page.getByRole('combobox', { name: 'Город', exact: true }).click();
    await page
      .getByRole('listbox', { name: 'Город', exact: true })
      .screenshot({ path: testInfo.outputPath(`dropdown-${theme}.png`) });
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Открыть диалог' }).click();
    await page.getByRole('dialog').screenshot({
      path: testInfo.outputPath(`dialog-${theme}.png`),
      animations: 'disabled',
    });
  });
