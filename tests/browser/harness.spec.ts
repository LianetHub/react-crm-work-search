import { expect, test } from '@playwright/test';

// The stage-03 scaffold uses system fonts. Stage 04 replaces legacy Google Fonts
// with local Onest; no external resource may make this harness nondeterministic.
test.beforeEach(async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
  await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('mock mode preserves real session and controls pending/error/retry without HTTP', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/'))
      requests.push(request.url());
  });
  await page.addInitScript(() => {
    localStorage.setItem('crm-refresh', 'real-token-must-survive');
    localStorage.setItem('crm-username', 'real-user');
  });
  await page.goto('/__dev/scenarios');
  await expect(page.getByTestId('data-mode')).toHaveText(
    'ДЕМО · данные в памяти',
  );
  await page.getByRole('button', { name: 'Войти как клиент' }).click();
  await expect(page.getByTestId('candidate-count')).toHaveText('240');
  await page.getByLabel('Сценарий списка').selectOption('loading');
  await expect(page.getByRole('status')).toHaveText('Загрузка…');
  await page.getByRole('button', { name: 'Завершить ожидание' }).click();
  await expect(page.getByTestId('candidate-count')).toHaveText('240');
  await page.getByLabel('Сценарий списка').selectOption('error');
  await expect(page.getByRole('alert')).toContainText('503');
  await page.getByRole('button', { name: 'Повторить успешно' }).click();
  await expect(page.getByTestId('candidate-count')).toHaveText('240');
  await page.getByLabel('Личная заметка').fill('Browser demo note');
  await page.getByRole('button', { name: 'Сохранить заметку' }).click();
  await expect(page.getByTestId('note-result')).toHaveText('Сохранено');
  await page.getByRole('button', { name: 'Сбросить демо' }).click();
  await expect(page.getByTestId('session')).toHaveText('Гость');
  expect(
    await page.evaluate(() => [
      localStorage.getItem('crm-refresh'),
      localStorage.getItem('crm-username'),
    ]),
  ).toEqual(['real-token-must-survive', 'real-user']);
  expect(requests).toEqual([]);
});

for (const theme of ['light', 'dark'])
  test(`@visual scaffold evidence ${theme} (not a Figma baseline)`, async ({
    page,
  }, testInfo) => {
    await page.addInitScript(
      (theme) => localStorage.setItem('crm-theme', theme),
      theme,
    );
    await page.goto('/__dev/scenarios');
    await page.getByRole('button', { name: 'Войти как клиент' }).click();
    await expect(page.getByTestId('candidate-count')).toHaveText('240');
    await page.locator('[data-screenshot-region]').screenshot({
      path: testInfo.outputPath(`harness-${theme}.png`),
      animations: 'disabled',
    });
    await testInfo.attach(`harness-${theme}`, {
      path: testInfo.outputPath(`harness-${theme}.png`),
      contentType: 'image/png',
    });
  });
