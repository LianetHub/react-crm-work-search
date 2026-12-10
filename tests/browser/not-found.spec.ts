import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`unknown URL skips session loading / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript((value) => {
                localStorage.setItem('crm-theme', value);
                localStorage.setItem('crm-refresh', 'routing-test-refresh');
            }, theme);
            let release!: () => void;
            const gate = new Promise<void>((resolve) => {
                release = resolve;
            });
            let restoring = false;
            await page.route('**/api/v1/token/refresh/', async (route) => {
                restoring = true;
                await gate;
                await route.fulfill({
                    status: 401,
                    json: { detail: 'Test session expired' },
                });
            });
            await page.goto('/admin/statifdsdf');
            await expect.poll(() => restoring).toBe(true);
            await expect(
                page.getByRole('heading', { name: 'Страница не найдена' }),
            ).toBeVisible();
            await expect(page.getByLabel('Загрузка приложения')).toHaveCount(0);
            const back = page.getByRole('button', {
                name: 'Назад',
                exact: true,
            });
            const home = page.getByRole('button', {
                name: 'В кабинет',
                exact: true,
            });
            expect(
                await back.evaluate((el) => getComputedStyle(el).fontSize),
            ).toBe('16px');
            expect(
                await back.evaluate((el) => getComputedStyle(el).fontSize),
            ).toBe(await home.evaluate((el) => getComputedStyle(el).fontSize));
            await page.screenshot({
                path: info.outputPath('404.png'),
                fullPage: true,
                animations: 'disabled',
            });
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
            release();
            await expect(
                page.getByRole('heading', { name: 'Страница не найдена' }),
            ).toBeVisible();
            await back.click();
            await expect(
                page.getByRole('heading', {
                    name: 'Войдите в рабочий кабинет',
                }),
            ).toBeVisible();
        });
    }
}

test('known protected route still waits for session restoration', async ({
    page,
}) => {
    await page.addInitScript(() =>
        localStorage.setItem('crm-refresh', 'routing-test-refresh'),
    );
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
        release = resolve;
    });
    await page.route('**/api/v1/token/refresh/', async (route) => {
        await gate;
        await route.fulfill({
            status: 401,
            json: { detail: 'Test session expired' },
        });
    });
    await page.goto('/admin/statistics');
    await expect(page.getByLabel('Загрузка приложения')).toBeVisible();
    await expect(
        page.getByRole('heading', { name: 'Страница не найдена' }),
    ).toHaveCount(0);
    await expect(page.locator('[data-statistics]')).toHaveCount(0);
    release();
    await expect(page).toHaveURL(/\/login\?next=/);
});
