import { expect, test } from '@playwright/test';
import { apiPath } from '../support/api-path';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1586]) {
        test(`login spinner remains visible while pending / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            await page.setViewportSize({ width, height: 900 });
            await page.addInitScript(
                (theme) => localStorage.setItem('crm-theme', theme),
                theme,
            );
            // A pending indicator must render even when image requests fail.
            await page.route('**/*.svg', (route) => route.abort('failed'));
            let releaseRequest: () => void = () => {};
            const requestHeld = new Promise<void>((resolve) => {
                releaseRequest = resolve;
            });
            let requests = 0;
            await page.route(
                (url) => apiPath(url) === '/api/v1/token/',
                async (route) => {
                    requests += 1;
                    await requestHeld;
                    await route.abort('failed');
                },
            );
            await page.goto('/login');
            await page
                .getByLabel('Логин', { exact: true })
                .fill('test-only-user');
            await page
                .getByLabel('Пароль', { exact: true })
                .fill('test-only-value');
            const button = page.getByRole('button', {
                name: 'Войти в кабинет',
                exact: true,
            });
            const originalBox = await button.boundingBox();
            await button.click();
            try {
                await expect(button).toHaveAttribute('aria-busy', 'true');
                await expect(button).toBeDisabled();
                const spinner = button.locator(':scope > [aria-hidden="true"]');
                await expect(spinner).toBeVisible();
                await expect(spinner).toHaveCSS('width', '24px');
                await expect(spinner).toHaveCSS('height', '24px');
                await expect(spinner).toHaveCSS('fill', 'rgb(255, 255, 255)');
                await expect(spinner.locator('path')).toBeVisible();
                await expect(spinner).not.toHaveCSS('animation-name', 'none');
                expect(await button.boundingBox()).toEqual(originalBox);
                await page.screenshot({
                    path: info.outputPath('login-loading.png'),
                });
                await page.getByLabel('Пароль', { exact: true }).press('Enter');
                expect(requests).toBe(1);
                await page.emulateMedia({ reducedMotion: 'reduce' });
                await expect(spinner).toBeVisible();
                await expect(spinner).toHaveCSS('animation-name', 'none');
            } finally {
                releaseRequest();
            }
            await expect(
                page.getByRole('button', {
                    name: 'Повторить вход',
                    exact: true,
                }),
            ).toBeEnabled();
            await expect(page).toHaveURL(/\/login/);
            expect(
                await page.evaluate(() => localStorage.getItem('crm-refresh')),
            ).toBeNull();
        });
    }
}
