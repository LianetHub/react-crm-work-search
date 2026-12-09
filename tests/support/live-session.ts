import { expect, test, type Page } from '@playwright/test';

export async function login(page: Page, role: 'client' | 'admin' = 'admin') {
    const prefix = `CRM_TEST_${role.toUpperCase()}`;
    const username = process.env[`${prefix}_USERNAME`];
    const password = process.env[`${prefix}_PASSWORD`];
    test.skip(
        !username || !password,
        'Local test-account credentials are required.',
    );
    const failures: string[] = [];
    page.on('requestfailed', (request) => {
        if (
            request.url().includes('/api/v1/') &&
            request.failure()?.errorText !== 'net::ERR_ABORTED'
        ) {
            failures.push(
                `${new URL(request.url()).pathname}: ${request.failure()?.errorText}`,
            );
        }
    });
    page.on('response', (response) => {
        if (response.url().includes('/api/v1/') && response.status() >= 400) {
            failures.push(
                `${new URL(response.url()).pathname}: HTTP ${response.status()}`,
            );
        }
    });
    await page.goto('/login');
    await page.getByLabel('Логин', { exact: true }).fill(username!);
    await page.getByLabel('Пароль', { exact: true }).fill(password!);
    await page
        .getByRole('button', { name: 'Войти в кабинет', exact: true })
        .click();
    await page.waitForFunction(
        () => !document.querySelector('button[aria-busy="true"]'),
    );
    if (page.url().includes('/login')) {
        await page.getByLabel('Пароль', { exact: true }).fill('');
        await page.getByLabel('Логин', { exact: true }).fill('');
    }
    expect(
        failures,
        'Live API login failures (without credentials or response bodies)',
    ).toEqual([]);
    await expect(page).toHaveURL(role === 'admin' ? /\/admin\// : /\/app\//, {
        timeout: 20000,
    });
    await page.waitForLoadState('networkidle');
    return failures;
}
