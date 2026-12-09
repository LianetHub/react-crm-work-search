import { test, expect } from '@playwright/test';
import { login } from '../support/live-session';

for (const role of ['client', 'admin'] as const) {
    test(`${role} header and mobile menu retain their layout`, async ({
        page,
    }) => {
        test.setTimeout(90000);
        await login(page, role);
        const path = role === 'client' ? '/app/candidates' : '/admin/activity';
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible({
            timeout: 30000,
        });
        for (const width of [390, 1586]) {
            for (const theme of ['light', 'dark']) {
                await page.setViewportSize({ width, height: 700 });
                await expect(
                    page.getByRole('heading', { level: 1 }),
                ).toBeVisible();
                await page.evaluate(
                    (theme) => (document.documentElement.dataset.theme = theme),
                    theme,
                );
                const header = page.locator('header').first();
                await expect(header).toHaveCSS('position', 'sticky');
                await page.evaluate(() =>
                    window.scrollTo(0, document.documentElement.scrollHeight),
                );
                expect(Math.abs((await header.boundingBox())!.y)).toBeLessThan(
                    1,
                );
                if (width === 390) {
                    await header
                        .getByRole('button', { name: 'Меню', exact: true })
                        .click();
                    await expect(
                        page.getByRole('dialog', { name: 'Меню кабинета' }),
                    ).toBeVisible();
                    await page.keyboard.press('Escape');
                    await expect(
                        page.getByRole('dialog', { name: 'Меню кабинета' }),
                    ).toHaveCount(0);
                }
                expect(
                    await page.evaluate(
                        () => document.documentElement.scrollWidth,
                    ),
                ).toBeLessThanOrEqual(width);
            }
        }
    });
}
