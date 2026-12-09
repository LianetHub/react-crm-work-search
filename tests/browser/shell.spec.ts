import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';

test('client cannot open admin routes and unknown routes offer a safe return', async ({
    page,
}) => {
    await login(page, 'client');
    await page.goto('/admin/accounts');
    await expect(
        page.getByRole('heading', { name: 'Нет доступа к этому разделу' }),
    ).toBeVisible();
    await page.goto('/missing');
    await expect(
        page.getByRole('heading', { name: 'Страница не найдена' }),
    ).toBeVisible();
});

test('admin navigation keeps all product sections visible', async ({
    page,
}) => {
    await login(page, 'admin');
    for (const path of [
        '/admin/resumes',
        '/admin/resumes/import',
        '/admin/accounts',
        '/admin/statistics',
        '/admin/activity',
        '/admin/settings',
    ]) {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page.locator('[data-shell-topbar]')).toBeVisible();
        await expect(page).not.toHaveURL(/\/login/);
    }
});
