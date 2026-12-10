import { expect, test } from '@playwright/test';

test('no demo session bypasses login', async ({ page }) => {
    await page.goto('/__dev/session?role=admin');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByLabel('Логин', { exact: true })).toBeVisible();
});

for (const role of ['client', 'admin'] as const) {
    for (const theme of ['light', 'dark'] as const) {
        for (const mobile of [false, true]) {
            test(`${role} / ${theme} / ${mobile ? 'mobile' : 'desktop'} real API`, async ({
                page,
            }) => {
                // The live server can take 10–14 s per read; the preview follows the list.
                test.setTimeout(90000);
                const prefix = `CRM_TEST_${role.toUpperCase()}`;
                const username = process.env[`${prefix}_USERNAME`];
                const password = process.env[`${prefix}_PASSWORD`];
                test.skip(
                    !username || !password,
                    'Local test-account credentials are required.',
                );
                await page.setViewportSize(
                    mobile
                        ? { width: 390, height: 844 }
                        : { width: 1440, height: 1000 },
                );
                await page.addInitScript(
                    (theme) => localStorage.setItem('crm-theme', theme),
                    theme,
                );
                const errors: string[] = [];
                page.on('pageerror', (error) => errors.push(error.name));
                page.on('requestfailed', (request) => {
                    if (
                        request.url().includes('/api/v1/') &&
                        request.failure()?.errorText !== 'net::ERR_ABORTED'
                    )
                        errors.push(
                            `${new URL(request.url()).pathname}: ${request.failure()?.errorText}`,
                        );
                });
                await page.goto('/login');
                await page.getByLabel('Логин', { exact: true }).fill(username!);
                await page
                    .getByLabel('Пароль', { exact: true })
                    .fill(password!);
                await page
                    .getByRole('button', {
                        name: 'Войти в кабинет',
                        exact: true,
                    })
                    .click();
                await page.waitForFunction(
                    () => !document.querySelector('button[aria-busy="true"]'),
                );
                if (page.url().includes('/login')) {
                    await page.getByLabel('Пароль', { exact: true }).fill('');
                    await page.getByLabel('Логин', { exact: true }).fill('');
                }
                expect(errors).toEqual([]);
                await expect(page).toHaveURL(
                    role === 'admin' ? /\/admin\/resumes/ : /\/app\/candidates/,
                    { timeout: 20000 },
                );
                await expect(page.locator('html')).toHaveAttribute(
                    'data-theme',
                    theme,
                );
                await expect(page.locator('h1')).toBeVisible();
                await expect(page.locator('[aria-busy="true"]')).toHaveCount(
                    0,
                    {
                        timeout: 45000,
                    },
                );
                await page.waitForLoadState('networkidle');
                await expect(
                    page.getByText(
                        'Ответ сервера не соответствует опубликованной схеме.',
                        { exact: true },
                    ),
                ).toHaveCount(0);
                await page.reload();
                await expect(page.locator('h1')).toBeVisible({
                    timeout: 20000,
                });
                await expect(page).not.toHaveURL(/\/login/);
                await page.waitForLoadState('networkidle');
                if (role === 'admin') {
                    await page.goto('/admin/resumes/import');
                    await page
                        .getByLabel('Прямая ссылка на резюме')
                        .fill('https://www.work.ua/resumes/1234567/');
                    await page
                        .getByRole('button', {
                            name: 'Продолжить',
                            exact: true,
                        })
                        .click();
                    await expect(
                        page.getByLabel('Телефон кандидата'),
                    ).toBeVisible();
                    await expect(
                        page.getByRole('button', {
                            name: 'Добавить резюме в базу',
                        }),
                    ).toBeVisible();
                } else {
                    await page.goto('/app/subscriptions');
                    await expect(page.locator('h1')).toBeVisible();
                }
                await expect(page.locator('[aria-busy="true"]')).toHaveCount(
                    0,
                    {
                        timeout: 45000,
                    },
                );
                const overflow = await page.evaluate(
                    () =>
                        document.documentElement.scrollWidth >
                        window.innerWidth + 1,
                );
                expect(overflow).toBe(false);
                expect(errors).toEqual([]);
                await page.screenshot({
                    path: `test-results/live-${role}-${theme}-${mobile ? 'mobile' : 'desktop'}.png`,
                    fullPage: true,
                });
            });
        }
    }
}
