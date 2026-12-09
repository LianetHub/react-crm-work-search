import { test, expect } from '@playwright/test';
import { login } from '../support/live-session';

for (const theme of ['light', 'dark']) {
    for (const mobile of [false, true]) {
        test(`@visual real admin screens ${theme} ${mobile ? 'mobile' : 'desktop'}`, async ({
            page,
        }, info) => {
            test.setTimeout(90000);
            await page.addInitScript(
                (theme) => localStorage.setItem('crm-theme', theme),
                theme,
            );
            await page.setViewportSize(
                mobile
                    ? { width: 390, height: 844 }
                    : { width: 1440, height: 1000 },
            );
            const failures = await login(page, 'admin');
            for (const path of [
                '/admin/resumes',
                '/admin/resumes/import',
                '/admin/accounts',
                '/admin/statistics',
                '/admin/activity',
                '/admin/settings',
            ]) {
                await page.goto(path);
                await page.waitForLoadState('networkidle');
                await expect(
                    page.getByRole('heading', { level: 1 }),
                ).toBeVisible({
                    timeout: 20000,
                });
                await expect(page.locator('[aria-busy="true"]')).toHaveCount(
                    0,
                    {
                        timeout: 20000,
                    },
                );
                await expect(
                    page.getByText(
                        'Ответ сервера не соответствует опубликованной схеме.',
                        { exact: true },
                    ),
                ).toHaveCount(0);
                expect(
                    await page.evaluate(
                        () => document.documentElement.scrollWidth,
                    ),
                ).toBeLessThanOrEqual(mobile ? 390 : 1440);
                await page.screenshot({
                    path: info.outputPath(path.replaceAll('/', '-') + '.png'),
                    fullPage: true,
                });
            }
            expect(failures).toEqual([]);
        });
    }
}
