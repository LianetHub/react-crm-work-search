import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
});

test('direct card loads outside the first page and returns to the same selection', async ({
  page,
}) => {
  await page.goto('/app/candidates/18?source=robotaua&page=2');
  await expect(
    page.getByRole('heading', { name: 'Павел Сидоренко', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('combobox', { name: 'Текущий статус', exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Павел Сидоренко', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'К списку', exact: true }).click();
  await expect(page).toHaveURL(/source=robotaua&page=2&selected=18/);
  await expect(
    page.getByRole('complementary', { name: 'Превью кандидата' }),
  ).toContainText('Павел Сидоренко');
});

test('draft protects selection, navigation, browser back and logout', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&selected=3');
  await page
    .getByRole('button', { name: 'Виктория Гончаренко', exact: true })
    .click();
  // Both screens have a note field. Wait for the accepted route transition so
  // fill targets the full card, not the outgoing preview during React's transition.
  await expect(
    page.getByRole('heading', { name: 'Карточка кандидата', exact: true }),
  ).toBeVisible();
  const note = page.getByRole('textbox', {
    name: 'Текст заметки',
    exact: true,
  });
  await note.fill('Перезвонить завтра');
  await page.goBack();
  const dialog = page.getByRole('dialog', { name: 'Сохранить изменения?' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Остаться', exact: true }).click();
  await expect(note).toHaveValue('Перезвонить завтра');
  await page.getByRole('button', { name: 'К списку', exact: true }).click();
  await dialog
    .getByRole('button', { name: 'Сохранить и перейти', exact: true })
    .click();
  await expect(page).toHaveURL(/selected=3/);
  await expect(note).toHaveValue('Перезвонить завтра');
  await note.fill('Ещё не сохранено');
  await page
    .locator('[data-candidate-row]')
    .first()
    .getByRole('button')
    .click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Остаться', exact: true }).click();
  await expect(note).toHaveValue('Ещё не сохранено');
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await expect(dialog).toBeVisible();
  await dialog
    .getByRole('button', { name: 'Не сохранять', exact: true })
    .click();
  await expect(page).toHaveURL(/\/login$/);
});

test('missing record is explicit, absent fields are omitted and original URL is never guessed', async ({
  page,
}) => {
  await page.goto('/app/candidates/999');
  await expect(
    page.getByText('Кандидат не найден', { exact: true }),
  ).toBeVisible();
  await page.goto('/app/candidates/24');
  await expect(
    page.getByRole('heading', { name: 'Иван Соколов', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Телефон не указан', { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Скопировать телефон' }),
  ).toHaveCount(0);
  await expect(
    page.getByText('Оригинал резюме недоступен', { exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Оригинал резюме/ })).toHaveCount(
    0,
  );
});

test('note failure retains draft and reports status success independently', async ({
  page,
}) => {
  await page.goto('/__dev/candidate-card');
  await page
    .getByLabel('candidates.setNote', { exact: true })
    .selectOption('error');
  await page.getByRole('link', { name: 'Открыть карточку' }).click();
  await page
    .getByRole('combobox', { name: 'Текущий статус', exact: true })
    .click();
  await page.getByRole('option', { name: 'Одобрен', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Текст заметки' })
    .fill('Сохранить после восстановления сети');
  await page
    .getByRole('button', { name: 'Сохранить состояние', exact: true })
    .click();
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByText('Статус сохранён', { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByText('Заметка не сохранена', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'К списку', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Сохранить изменения?' });
  await dialog.getByRole('button', { name: 'Сохранить и перейти' }).click();
  await expect(
    page.getByRole('region', { name: 'Уведомления действий' }),
  ).toContainText('Заметка не сохранена');
  await dialog.getByRole('button', { name: 'Остаться' }).click();
  await expect(
    page.getByRole('textbox', { name: 'Текст заметки' }),
  ).toHaveValue('Сохранить после восстановления сети');
});

test('failed note load prevents overwriting unknown server content', async ({
  page,
}) => {
  await page.goto('/__dev/candidate-card');
  await page
    .getByLabel('candidates.note', { exact: true })
    .selectOption('error');
  await page.getByRole('link', { name: 'Открыть карточку' }).click();
  await expect(
    page.getByRole('textbox', { name: 'Текст заметки' }),
  ).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Сохранить состояние', exact: true }),
  ).toBeEnabled();
  await expect(page.getByText(/Редактирование отключено/)).toBeVisible();
});

test('clearing a saved note needs confirmation, including save before leaving', async ({
  page,
}) => {
  await page.goto('/app/candidates/18');
  const note = page.getByRole('textbox', { name: 'Текст заметки' });
  await note.fill('Сохранённая заметка');
  await page
    .getByRole('button', { name: 'Сохранить состояние', exact: true })
    .click();
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByText('Состояние кандидата сохранено', { exact: true }),
  ).toBeVisible();
  await note.fill('');
  await page
    .getByRole('button', { name: 'Сохранить состояние', exact: true })
    .click();
  await page
    .getByRole('dialog', { name: 'Очистить личную заметку?' })
    .getByRole('button', { name: 'Отмена', exact: true })
    .click();
  await page.getByRole('button', { name: 'К списку', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Сохранить изменения?' })
    .getByRole('button', { name: 'Сохранить и перейти' })
    .click();
  await page
    .getByRole('dialog', { name: 'Очистить личную заметку?' })
    .getByRole('button', { name: 'Очистить и перейти' })
    .click();
  await expect(page).toHaveURL(/selected=18/);
  await expect(note).toHaveValue('');
});

test('contacts distinguish blocked windows and missing phones without claiming account status', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.open = () => null;
  });
  await page.goto('/app/candidates/18');
  await page.getByRole('button', { name: 'Telegram', exact: true }).click();
  await expect(
    page.getByText('Не удалось открыть мессенджер', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/номер не зарегистрирован/i)).toHaveCount(0);
  await page.goto('/app/candidates/24');
  await page
    .getByRole('button', { name: 'WhatsApp', exact: true })
    .dispatchEvent('click');
  await expect(
    page.getByText('Телефон не указан.', { exact: true }).first(),
  ).toBeVisible();
});

test('saved note survives a new demo session', async ({ page }) => {
  await page.goto('/app/candidates/18');
  await page
    .getByRole('textbox', { name: 'Текст заметки' })
    .fill('Личная заметка клиента');
  await page
    .getByRole('button', { name: 'Сохранить состояние', exact: true })
    .click();
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByText('Состояние кандидата сохранено', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await page.getByLabel('Логин', { exact: true }).fill('client');
  await page.getByLabel('Пароль', { exact: true }).fill('demo');
  await page
    .getByRole('button', { name: 'Войти в кабинет', exact: true })
    .click();
  for (const number of [2, 3, 4])
    await page
      .getByRole('button', { name: 'Страница ' + number, exact: true })
      .click();
  await page
    .locator('[data-candidate-row]')
    .filter({ hasText: 'Павел Сидоренко' })
    .getByRole('button')
    .click();
  await expect(
    page.getByRole('textbox', { name: 'Текст заметки' }),
  ).toHaveValue('Личная заметка клиента');
});

test('cancelled selection keeps the filtered row and its draft until navigation is confirmed', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&status=viewed&selected=2');
  const preview = page.getByRole('complementary', { name: 'Превью кандидата' });
  await preview.getByRole('combobox', { name: 'Статус', exact: true }).click();
  await page.getByRole('option', { name: 'Архив', exact: true }).click();
  await expect(
    preview.getByRole('combobox', { name: 'Статус', exact: true }),
  ).toContainText('Архив');
  await page
    .getByRole('textbox', { name: 'Текст заметки' })
    .fill('Оставить открытым');
  await page
    .locator('[data-candidate-row]')
    .filter({ hasText: 'Игорь Коваль' })
    .getByRole('button')
    .click();
  const dialog = page.getByRole('dialog', { name: 'Сохранить изменения?' });
  await dialog.getByRole('button', { name: 'Остаться', exact: true }).click();
  await expect(
    page.locator('[data-candidate-row]').filter({ hasText: 'Богдан Мельник' }),
  ).toHaveCount(1);
  await expect(
    page.getByRole('textbox', { name: 'Текст заметки' }),
  ).toHaveValue('Оставить открытым');
  await page
    .locator('[data-candidate-row]')
    .filter({ hasText: 'Игорь Коваль' })
    .getByRole('button')
    .click();
  await dialog
    .getByRole('button', { name: 'Не сохранять', exact: true })
    .click();
  await expect(page).toHaveURL(/selected=46/);
  await expect(
    page.locator('[data-candidate-row]').filter({ hasText: 'Богдан Мельник' }),
  ).toHaveCount(1);
});

test('draft protects view mode, filters, sidebar navigation and browser reload', async ({
  page,
}) => {
  await page.goto('/app/candidates?source=all&selected=3');
  const note = page.getByRole('textbox', { name: 'Текст заметки' });
  await note.fill('Черновик перед переходом');
  const dialog = page.getByRole('dialog', { name: 'Сохранить изменения?' });
  for (const action of [
    () => page.getByRole('radio', { name: 'Карусель', exact: true }).click(),
    () => page.getByRole('radio', { name: 'Work.ua', exact: true }).click(),
    () => page.getByRole('link', { name: 'Мои подписки', exact: true }).click(),
  ]) {
    await action();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Остаться', exact: true }).click();
    await expect(page).toHaveURL(/source=all&selected=3$/);
    await expect(note).toHaveValue('Черновик перед переходом');
  }
  const unload = page.waitForEvent('dialog');
  await page.evaluate(() => {
    window.setTimeout(() => window.location.reload(), 0);
  });
  const nativeDialog = await unload;
  expect(nativeDialog.type()).toBe('beforeunload');
  await nativeDialog.dismiss();
  await expect(note).toHaveValue('Черновик перед переходом');
});

test('text entered during an in-flight save remains a separate unsaved draft', async ({
  page,
}) => {
  await page.goto('/__dev/candidate-card');
  await page
    .getByLabel('candidates.setNote', { exact: true })
    .selectOption('loading');
  await page.getByRole('link', { name: 'Открыть карточку' }).click();
  const note = page.getByRole('textbox', { name: 'Текст заметки' });
  await note.fill('Первый текст');
  await page
    .getByRole('button', { name: 'Сохранить состояние', exact: true })
    .click();
  await expect(
    page.getByText('Сохраняем состояние кандидата', { exact: true }),
  ).toBeVisible();
  await note.fill('Новый текст во время сохранения');
  await page.evaluate(async () => {
    const modulePath = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ modulePath);
    runtime.mock.release('candidates.setNote');
  });
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByText('Состояние кандидата сохранено', { exact: true }),
  ).toBeVisible();
  await expect(note).toHaveValue('Новый текст во время сохранения');
  await page.getByRole('button', { name: 'К списку', exact: true }).click();
  await expect(
    page.getByRole('dialog', { name: 'Сохранить изменения?' }),
  ).toBeVisible();
});

test('a pending state save protects selection and updates its original candidate', async ({
  page,
}) => {
  await page.goto('/__dev/candidate-card');
  await page
    .getByLabel('candidates.setStatus', { exact: true })
    .selectOption('loading');
  await page.getByRole('link', { name: 'Открыть карточку' }).click();
  await page.getByRole('button', { name: 'К списку', exact: true }).click();
  const preview = page.getByRole('complementary', { name: 'Превью кандидата' });
  await preview.getByRole('combobox', { name: 'Статус', exact: true }).click();
  await page.getByRole('option', { name: 'Одобрен', exact: true }).click();
  await preview.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await page
    .locator('[data-candidate-row]')
    .first()
    .getByRole('button')
    .click();
  await expect(page).toHaveURL(/selected=18/);
  await page.evaluate(async () => {
    const modulePath = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ modulePath);
    runtime.mock.release('candidates.setStatus');
  });
  await page
    .getByRole('dialog', { name: 'Сохранить изменения?' })
    .getByRole('button', { name: 'Остаться', exact: true })
    .click();
  await expect(
    preview.getByRole('combobox', { name: 'Статус', exact: true }),
  ).toBeEnabled();
  await page
    .locator('[data-candidate-row]')
    .first()
    .getByRole('button')
    .click();
  await expect(page).toHaveURL(/selected=12/);
  await expect(preview.getByRole('combobox')).toContainText('Проверка');
  await page
    .locator('[data-candidate-row]')
    .filter({ hasText: 'Павел Сидоренко' })
    .getByRole('button')
    .click();
  await expect(
    preview.getByRole('combobox', { name: 'Статус', exact: true }),
  ).toContainText('Одобрен');
});

test('a failed status load never presents an invented New status', async ({
  page,
}) => {
  await page.goto('/__dev/candidate-card');
  await page
    .getByLabel('candidates.status', { exact: true })
    .selectOption('error');
  await page.getByRole('link', { name: 'Открыть карточку' }).click();
  const status = page.getByRole('combobox', {
    name: 'Текущий статус',
    exact: true,
  });
  await expect(status).toBeDisabled();
  await expect(status).toContainText('Статус недоступен');
  await expect(
    page.getByRole('textbox', { name: 'Текст заметки' }),
  ).toBeEnabled();
});

test('status failure does not prevent saving the private note', async ({
  page,
}) => {
  await page.goto('/__dev/candidate-card');
  await page
    .getByLabel('candidates.setStatus', { exact: true })
    .selectOption('error');
  await page.getByRole('link', { name: 'Открыть карточку' }).click();
  await page
    .getByRole('combobox', { name: 'Текущий статус', exact: true })
    .click();
  await page.getByRole('option', { name: 'Одобрен', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Текст заметки' })
    .fill('Статус повторить позже');
  await page
    .getByRole('button', { name: 'Сохранить состояние', exact: true })
    .click();
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByText('Заметка сохранена', { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('region', { name: 'Уведомления действий' })
      .getByText('Статус не сохранён', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Повторить статус', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'К списку', exact: true }).click();
  await expect(
    page.getByRole('dialog', { name: 'Сохранить изменения?' }),
  ).toBeVisible();
});

test('forbidden card does not reveal the candidate or expose an editor', async ({
  page,
}) => {
  await page.goto('/__dev/candidate-card');
  await page
    .getByLabel('candidates.detail', { exact: true })
    .selectOption('forbidden');
  await page.getByRole('link', { name: 'Открыть карточку' }).click();
  await expect(
    page.getByText('Нет доступа к кандидату', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Павел Сидоренко', exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('textbox', { name: 'Текст заметки' }),
  ).toHaveCount(0);
});

test('long details and automatic note growth stay inside the desktop card', async ({
  page,
}) => {
  await page.goto('/__dev/candidate-card-fixture?state=long');
  const note = page.getByRole('textbox', { name: 'Текст заметки' });
  await note.fill(
    'Длинная заметка с результатами общения и следующими действиями.\n'.repeat(
      35,
    ),
  );
  const dimensions = await note.evaluate((el) => ({
    height: el.clientHeight,
    scroll: el.scrollHeight,
    width: el.clientWidth,
    scrollWidth: el.scrollWidth,
  }));
  expect(dimensions.height).toBeGreaterThan(600);
  expect(dimensions.scroll).toBe(dimensions.height);
  expect(dimensions.scrollWidth).toBe(dimensions.width);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(1586);
  await expect(
    page.getByRole('button', { name: 'Telegram', exact: true }),
  ).toBeVisible();
  expect(
    (await page.getByRole('article').boundingBox())!.height,
  ).toBeGreaterThan(615);
});

test('mobile card edits, copies contacts and protects menu navigation with an accessible dialog', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    window.open = () => null;
  });
  await page.goto('/app/candidates?source=robotaua&page=2');
  await expect(page).not.toHaveURL(/selected=/);
  await page
    .locator('[data-candidate-row]')
    .filter({ hasText: 'Павел Сидоренко' })
    .getByRole('button')
    .click();
  await expect(
    page.getByRole('heading', { name: 'Карточка кандидата', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Telegram', exact: true }).click();
  await expect(
    page
      .getByText(
        'Браузер заблокировал новое окно. Разрешите открытие или скопируйте номер.',
        {
          exact: true,
        },
      )
      .first(),
  ).toBeVisible();
  await page.getByTitle('Скопировать телефон').click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe('+380000000000');
  // D62 keeps the blocked-messenger error until dismissed; it is a separate
  // notification from the successful copy and can overlay the return action.
  const notices = page.getByRole('region', { name: 'Уведомления действий' });
  while (
    await notices.getByRole('button', { name: 'Закрыть уведомление' }).count()
  )
    await notices
      .getByRole('button', { name: 'Закрыть уведомление' })
      .first()
      .click();
  const note = page.getByRole('textbox', { name: 'Текст заметки' });
  await note.fill('Мобильная заметка');
  await page.getByRole('button', { name: 'Меню', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Меню кабинета' })
    .getByRole('link', { name: 'Мои подписки', exact: true })
    .click();
  const dialog = page.getByRole('dialog', { name: 'Сохранить изменения?' });
  await expect(dialog).toBeVisible();
  expect((await dialog.boundingBox())!.width).toBe(358);
  await dialog.getByRole('button', { name: 'Остаться', exact: true }).click();
  await expect(note).toHaveValue('Мобильная заметка');
  await page.getByRole('button', { name: 'К списку', exact: true }).click();
  await dialog
    .getByRole('button', { name: 'Сохранить и перейти', exact: true })
    .click();
  await expect(page).toHaveURL(/source=robotaua&page=2&selected=18/);
  await page
    .locator('[data-candidate-row]')
    .filter({ hasText: 'Павел Сидоренко' })
    .getByRole('button')
    .click();
  await expect(note).toHaveValue('Мобильная заметка');
});

test('full card adapts across widths and dialogs remain reachable above a mobile keyboard', async ({
  page,
}) => {
  await page.goto('/__dev/candidate-card-fixture?state=long');
  for (const width of [360, 390, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
    const note = page.getByRole('textbox', { name: 'Текст заметки' });
    await note.fill(
      'Очень длинная строка заметки без пробелов: ' + 'слово'.repeat(100),
    );
    expect(await note.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
  }
  await page.setViewportSize({ width: 360, height: 400 });
  await page.goto('/__dev/candidate-card-fixture?state=unsaved');
  const dialog = page.getByRole('dialog');
  const box = (await dialog.boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(16);
  expect(box.y + box.height).toBeLessThanOrEqual(384);
  await dialog
    .getByRole('button', { name: 'Сохранить и перейти' })
    .scrollIntoViewIfNeeded();
  await expect(
    dialog.getByRole('button', { name: 'Сохранить и перейти' }),
  ).toBeInViewport();
});
