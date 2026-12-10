import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`autoload unsaved actions / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            test.setTimeout(90000);
            await page.setViewportSize({ width, height: 900 });
            await page.addInitScript(
                (theme) => localStorage.setItem('crm-theme', theme),
                theme,
            );
            await login(page, 'admin');
            await page.goto('/admin/settings/autoload');
            const actions = page.getByRole('group', {
                name: 'Несохранённые настройки',
            });
            await expect(actions).toHaveCount(0);
            const age = page
                .getByRole('textbox', { name: /Work.ua От, лет/ })
                .first();
            await expect(age).toBeVisible({ timeout: 45000 });
            await expect(page.getByText(/Возраст и включение/)).toHaveCount(0);
            const original = await age.inputValue();
            const changed = original === '21' ? '22' : '21';
            await page
                .getByLabel('Город', { exact: true })
                .fill('Нет такого города');
            await expect(actions).toHaveCount(0);
            const search = page.getByLabel('Город', { exact: true });
            await expect(search).toHaveAttribute(
                'placeholder',
                'Введите название города',
            );
            const empty = page.getByText('Город не найден', { exact: true });
            await expect(empty).toBeVisible();
            const searchBox = (await search.boundingBox())!;
            const emptyBox = (await empty.boundingBox())!;
            expect(emptyBox.y).toBeGreaterThanOrEqual(
                searchBox.y + searchBox.height,
            );
            expect(
                emptyBox.y - searchBox.y - searchBox.height,
            ).toBeLessThanOrEqual(20);
            expect(emptyBox.x).toBeCloseTo(searchBox.x, 0);
            await page.screenshot({
                path: info.outputPath('search-empty.png'),
                fullPage: false,
            });
            await page.getByLabel('Город', { exact: true }).fill('');
            await age.fill(changed);
            await expect(actions).toBeVisible();
            await expect(actions).toHaveCSS('position', 'fixed');
            expect(
                await actions.evaluate(
                    (el) => getComputedStyle(el).backgroundImage,
                ),
            ).toContain('linear-gradient');
            const before = (await actions.boundingBox())!;
            await page.evaluate(() =>
                window.scrollTo(0, document.documentElement.scrollHeight),
            );
            const after = (await actions.boundingBox())!;
            expect(after.y).toBeCloseTo(before.y, 0);
            expect(after.y + after.height).toBeCloseTo(900, 0);
            expect(after.x).toBe(width === 390 ? 0 : 272);
            expect(
                await page.evaluate(() => document.documentElement.scrollWidth),
            ).toBeLessThanOrEqual(width);
            await page.screenshot({
                path: info.outputPath('unsaved-actions.png'),
                fullPage: false,
            });
            await actions
                .getByRole('button', { name: 'Сбросить изменения' })
                .click();
            await expect(actions).toHaveCount(0);
            await expect(age).toHaveValue(original);
            await age.fill(changed);
            await expect(actions).toBeVisible();
            await age.fill(original);
            await expect(actions).toHaveCount(0);
            const toggle = page
                .getByRole('switch', { name: /Work.ua/ })
                .first();
            await toggle.click();
            await expect(actions).toBeVisible();
            await toggle.click();
            await expect(actions).toHaveCount(0);

            // Hold and fail only the test's PATCH transport; no server settings are changed.
            let releaseRequest!: () => void;
            let requestStarted!: () => void;
            const held = new Promise<void>((resolve) => {
                releaseRequest = resolve;
            });
            const started = new Promise<void>((resolve) => {
                requestStarted = resolve;
            });
            await page.route('**/api/v1/admin/cities/*/', async (route) => {
                if (route.request().method() !== 'PATCH') {
                    await route.continue();
                    return;
                }
                requestStarted();
                await held;
                await route.abort('failed');
            });
            const fields = page
                .getByRole('row')
                .filter({ has: age })
                .getByRole('textbox');
            for (const [index, value] of ['14', '65', '14', '65'].entries()) {
                await fields.nth(index).fill(value);
            }
            await toggle.click();
            const save = page.getByRole('button', {
                name: 'Сохранить настройки',
                exact: true,
            });
            await save.click();
            await started;
            try {
                await expect(save).toHaveAttribute('aria-busy', 'true');
                await expect(save).toBeDisabled();
                await expect(page.locator('[data-toast-viewport]')).toHaveCount(
                    0,
                );
            } finally {
                releaseRequest();
            }
            await expect(
                page.getByText(
                    'Не удалось сохранить настройки. Попробуйте позже.',
                    {
                        exact: true,
                    },
                ),
            ).toBeVisible();
            await expect(save).not.toHaveAttribute('aria-busy', 'true');
            await actions
                .getByRole('button', { name: 'Сбросить изменения' })
                .click();
            await expect(actions).toHaveCount(0);
        });
    }
}
