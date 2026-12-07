import { test, expect } from '@playwright/test';

test('typed and pasted passwords work through repeated role changes without reload', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/login');
  for (const [username, method] of [
    ['admin', 'type'],
    ['client', 'type'],
    ['admin2', 'paste'],
    ['client', 'paste'],
    ['admin', 'type'],
  ]) {
    const login = page.getByLabel('Логин', { exact: true }),
      password = page.getByLabel('Пароль', { exact: true });
    await expect(login).toHaveValue('');
    await expect(password).toHaveValue('');
    await login.pressSequentially(username, { delay: 10 });
    if (method === 'paste') {
      await page.evaluate(() => navigator.clipboard.writeText('demo'));
      await password.focus();
      await page.keyboard.press('Control+V');
    } else await password.pressSequentially('demo', { delay: 10 });
    await password.press('Enter');
    await expect(page).toHaveURL(
      username === 'client' ? /\/app\/candidates/ : /\/admin\/resumes/,
    );
    expect(
      await page.evaluate(() => sessionStorage.getItem('crm-demo-session')),
    ).toBe(username);
    await page.getByRole('button', { name: 'Выйти', exact: true }).click();
    await expect(page).toHaveURL(/\/login$/);
  }
});

test('submit uses the displayed fields when browser autofill has not dispatched input', async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'admin'),
  );
  await page.goto('/admin/resumes');
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel('Логин', { exact: true }).fill('admin');
  await page.getByLabel('Пароль', { exact: true }).fill('previous-password');
  // Reproduce a browser/password-manager write outside React's change event.
  await page.evaluate(() => {
    const set = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!;
    set.call(document.getElementById('login-username'), 'client');
    set.call(document.getElementById('login-password'), 'demo');
  });
  await expect(page.getByLabel('Логин', { exact: true })).toHaveValue('client');
  await expect(page.getByLabel('Пароль', { exact: true })).toHaveValue('demo');
  await page
    .getByRole('button', { name: 'Войти в кабинет', exact: true })
    .click();
  await expect(page).toHaveURL(/\/app\/candidates/);
});

test('expiry cancels a login queued behind logout and allows a clean retry', async ({
  page,
}) => {
  await page.goto('/__dev/auth');
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    runtime.mock.setScenario('auth.logout', 'loading');
  });
  await page
    .getByRole('button', { name: 'Завершить сессию', exact: true })
    .click();
  await page.getByLabel('Логин', { exact: true }).fill('client');
  await page.getByLabel('Пароль', { exact: true }).fill('demo');
  await page
    .getByRole('button', { name: 'Войти в кабинет', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Войти в кабинет', exact: true }),
  ).toBeDisabled();
  await page
    .getByRole('button', { name: 'Завершить сессию', exact: true })
    .click();
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    runtime.mock.release('auth.logout');
  });
  await expect(
    page.getByRole('button', { name: 'Повторить вход', exact: true }),
  ).toBeEnabled();
  await expect(page.getByLabel('Профиль сессии')).toHaveText('нет');
  expect(
    await page.evaluate(() => sessionStorage.getItem('crm-demo-session')),
  ).toBeNull();
  await page
    .getByRole('button', { name: 'Повторить вход', exact: true })
    .click();
  await expect(page).toHaveURL(/\/app\/candidates/);
});

test('a new login waits for the previous logout and retains the new role after it finishes', async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('auth-switching-seeded')) {
      sessionStorage.setItem('crm-demo-session', 'admin');
      sessionStorage.setItem('auth-switching-seeded', 'true');
    }
  });
  await page.goto('/admin/resumes');
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    runtime.mock.setScenario('auth.logout', 'loading');
  });
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await expect(page.getByLabel('Логин', { exact: true })).toBeVisible();
  await page.getByLabel('Логин', { exact: true }).pressSequentially('client');
  await page.getByLabel('Пароль', { exact: true }).pressSequentially('demo');
  await page
    .getByRole('button', { name: 'Войти в кабинет', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Войти в кабинет', exact: true }),
  ).toBeDisabled();
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    runtime.mock.release('auth.logout');
  });
  await expect(page).toHaveURL(/\/app\/candidates/);
  const session = await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    const result = await runtime.services.auth.profile();
    return result.kind === 'ok' ? result.data.username : result.kind;
  });
  expect(session).toBe('client');
  expect(
    await page.evaluate(() => sessionStorage.getItem('crm-demo-session')),
  ).toBe('client');
  await page.reload();
  await expect(page).toHaveURL(/\/app\/candidates/);
  await expect(page.locator('[data-shell-topbar]')).toContainText(
    'Демо клиент',
  );
});
