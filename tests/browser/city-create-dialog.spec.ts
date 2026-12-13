import { test, expect } from '@playwright/test';
import { login } from '../support/live-session';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`city creation grid / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            test.setTimeout(90000);
            await page.setViewportSize({ width, height: 900 });
            await page.addInitScript(
                (theme) => localStorage.setItem('crm-theme', theme),
                theme,
            );
            await login(page, 'admin');
            await page.goto('/admin/regions');
            await page
                .getByRole('button', { name: 'Добавить город', exact: true })
                .click();
            const dialog = page.getByRole('dialog', {
                name: 'Добавить город',
                exact: true,
            });
            await expect(dialog.getByLabel('ID площадки')).toHaveCount(0);
            await expect(dialog.getByRole('textbox')).toHaveCount(5);
            await dialog.getByLabel('Название города').fill('Київ');
            await dialog.getByLabel('Название города').fill('Біла Церква');
            for (const source of ['Work.ua', 'Robota.ua']) {
                const group = dialog.getByRole('group', {
                    name: source,
                    exact: true,
                });
                const from = group.getByRole('textbox', {
                    name: 'От',
                    exact: true,
                });
                const to = group.getByRole('textbox', {
                    name: 'До',
                    exact: true,
                });
                await from.fill('18');
                await to.fill('60');
                const toggle = group.getByRole('switch');
                const toggleColumn = toggle.locator('..');
                const fromBox = (await from.boundingBox())!;
                const toBox = (await to.boundingBox())!;
                const toggleBox = (await toggleColumn.boundingBox())!;
                expect(fromBox.width).toBeCloseTo(toBox.width, 0);
                expect(fromBox.width).toBeCloseTo(toggleBox.width, 0);
                expect(fromBox.x).toBeLessThan(toBox.x);
                expect(toBox.x).toBeLessThan(toggleBox.x);
            }
            await dialog
                .getByRole('switch', { name: 'Work.ua: включить источник' })
                .click();
            const cancel = dialog.getByRole('button', {
                name: 'Отмена',
                exact: true,
            });
            const submit = dialog.getByRole('button', {
                name: 'Добавить город',
                exact: true,
            });
            const cancelBox = (await cancel.boundingBox())!;
            const submitBox = (await submit.boundingBox())!;
            expect(cancelBox.width).toBeCloseTo(submitBox.width, 0);
            expect(cancelBox.y).toBeCloseTo(submitBox.y, 0);
            const nameBox = (await dialog
                .getByLabel('Название города')
                .boundingBox())!;
            expect(submitBox.x + submitBox.width - cancelBox.x).toBeCloseTo(
                nameBox.width,
                0,
            );
            expect(
                await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
            ).toBe(true);
            await page.screenshot({ path: info.outputPath('city-create.png') });

            // Inspect the submitted body without creating a city on the real server.
            let payload: unknown;
            await page.route('**/api/v1/admin/cities/', async (route) => {
                if (route.request().method() !== 'POST') {
                    await route.continue();
                    return;
                }
                payload = route.request().postDataJSON();
                await route.abort('failed');
            });
            await submit.click();
            await expect
                .poll(() => payload)
                .toEqual({
                    name: 'Біла Церква',
                    work_ua_id: 'bila-tserkva',
                    robota_ua_id: 'bila-tserkva',
                    work_ua_age_from: 18,
                    work_ua_age_to: 60,
                    robota_ua_age_from: 18,
                    robota_ua_age_to: 60,
                    work_ua_remote: false,
                    robota_ua_remote: false,
                    work_ua_enabled: true,
                    robota_ua_enabled: false,
                });
            await expect(submit).toBeEnabled();
            await cancel.click();
        });
    }
}
