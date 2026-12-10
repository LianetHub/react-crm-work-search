import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';

test('required credentials stay editable and password visibility is accessible', async ({
    page,
}) => {
    await page.goto('/login');
    await page
        .getByRole('button', { name: 'Войти в кабинет', exact: true })
        .click();
    await expect(
        page.getByText('Введите логин', { exact: true }),
    ).toBeVisible();
    await expect(
        page.getByText('Введите пароль', { exact: true }),
    ).toBeVisible();
    await page.getByLabel('Пароль', { exact: true }).fill('test-only-value');
    await page.getByRole('button', { name: 'Показать пароль' }).click();
    await expect(page.getByLabel('Пароль', { exact: true })).toHaveAttribute(
        'type',
        'text',
    );
    await page.getByRole('button', { name: 'Скрыть пароль' }).click();
    await expect(page.getByLabel('Пароль', { exact: true })).toHaveAttribute(
        'type',
        'password',
    );
});

test('real login reloads and logout clears the local session', async ({
    page,
}) => {
    await login(page, 'admin');
    await page.reload();
    await expect(page.locator('[data-shell-topbar]')).toBeVisible();
    await page
        .locator('[data-shell-sidebar]')
        .getByRole('button', { name: 'Выйти', exact: true })
        .click();
    await expect(page).toHaveURL(/\/login/);
    expect(
        await page.evaluate(() => localStorage.getItem('crm-refresh') === null),
    ).toBe(true);
    await page.goto('/admin/resumes');
    await expect(page).toHaveURL(/\/login/);
});

test('offline login shows an error without a successful local session', async ({
    page,
    context,
}) => {
    await page.goto('/login');
    await context.setOffline(true);
    await page.getByLabel('Логин', { exact: true }).fill('test-only-user');
    await page.getByLabel('Пароль', { exact: true }).fill('test-only-value');
    await page
        .getByRole('button', { name: 'Войти в кабинет', exact: true })
        .click();
    await expect(
        page.getByRole('button', { name: 'Повторить вход', exact: true }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
    expect(
        await page.evaluate(() => localStorage.getItem('crm-refresh') === null),
    ).toBe(true);
});
