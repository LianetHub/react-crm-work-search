import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`statistics date range / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            test.setTimeout(90000);
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            const requests: Record<string, string>[] = [];
            const errors: string[] = [];
            page.on('pageerror', (error) => errors.push(error.message));
            await page.route(
                '**/api/v1/admin/resumes/statistics/**',
                async (route) => {
                    expect(route.request().method()).toBe('GET');
                    const query = Object.fromEntries(
                        new URL(route.request().url()).searchParams,
                    );
                    requests.push(query);
                    const factor = query.source === 'all' ? 2 : 1;
                    await route.fulfill({
                        json: {
                            source: query.source,
                            start_at: query.start_at,
                            end_at: query.end_at,
                            manually_approved: factor * 2,
                            automatically_approved: factor,
                            pending_approval: factor,
                            total_approved: factor * 3,
                        },
                    });
                },
            );
            const tokenResponse = page.waitForResponse(
                (response) =>
                    new URL(response.url()).pathname.endsWith(
                        '/api/v1/token/',
                    ) && response.status() === 200,
            );
            const profileResponse = page.waitForResponse(
                (response) =>
                    new URL(response.url()).pathname.endsWith(
                        '/api/v1/users/me/',
                    ) && response.status() === 200,
            );
            await login(page);
            const { access } = await (await tokenResponse).json();
            const profile = await (await profileResponse).json();
            // Reuse this test session's valid access token during reload. Refresh endpoint
            // availability is covered separately and must not obscure range persistence.
            await page.route('**/api/v1/token/refresh/', (route) =>
                route.fulfill({ json: { access } }),
            );
            await page.route('**/api/v1/users/me/', (route) =>
                route.fulfill({ json: profile }),
            );
            await page.clock.setFixedTime(new Date('2026-12-08T13:00:00Z'));
            await page.goto('/admin/statistics?source=work&period=7');
            const section = page.locator('[data-statistics]');
            await expect(
                page.getByLabel('Загрузка статистики', { exact: true }),
            ).toHaveCount(0);
            await expect.poll(() => requests.length).toBeGreaterThan(0);
            await expect(
                section.getByRole('heading', {
                    name: 'Повторные поднятия',
                    exact: true,
                }),
            ).toBeVisible();
            await expect(
                section.getByText('Созданы за период, включая корзину', {
                    exact: true,
                }),
            ).toBeVisible();
            const initialCount = requests.length;
            await page
                .getByRole('button', { name: 'Выбрать дату', exact: true })
                .click();
            const calendar = page.getByRole('dialog', {
                name: 'Выбор периода',
            });
            await calendar
                .getByRole('gridcell', { name: /^1 декабря 2026/ })
                .click();
            await calendar
                .getByRole('button', { name: 'Применить период', exact: true })
                .click();
            await expect(calendar.getByRole('alert')).toHaveCount(0);
            await expect(page.getByRole('alert')).toContainText(
                'Выберите начало и конец периода',
            );
            expect(requests.length).toBe(initialCount);
            await calendar
                .getByRole('gridcell', { name: /^3 декабря 2026/ })
                .click();
            await page.screenshot({
                path: info.outputPath('calendar.png'),
                fullPage: true,
            });
            await calendar
                .getByRole('button', { name: 'Применить период', exact: true })
                .click();
            const selected = page.getByRole('button', {
                name: '01.12.2026 — 03.12.2026',
                exact: true,
            });
            await expect(selected).toHaveAttribute('aria-pressed', 'true');
            await expect(
                page.getByRole('button', { name: 'Выбрать дату', exact: true }),
            ).toHaveCount(0);
            await expect(
                page.getByRole('button', { name: '7 дней', exact: true }),
            ).toHaveAttribute('aria-pressed', 'false');
            await expect
                .poll(() => requests.at(-1))
                .toEqual({
                    source: 'work_ua',
                    start_at: '2026-11-30T22:00:00.000Z',
                    end_at: '2026-12-03T22:00:00.000Z',
                });
            await expect(page).toHaveURL(/from=2026-12-01&to=2026-12-03/);
            await page.screenshot({
                path: info.outputPath('selected-range.png'),
                fullPage: true,
            });
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
            await page.reload();
            await expect(selected).toHaveAttribute('aria-pressed', 'true');
            await selected.click();
            await expect(
                page.getByRole('button', { name: 'Выбрать дату', exact: true }),
            ).toBeVisible();
            await expect(
                page.getByRole('button', { name: 'Сегодня', exact: true }),
            ).toHaveAttribute('aria-pressed', 'true');
            await expect(page).toHaveURL(/source=work&period=today$/);
            await page
                .getByRole('button', { name: 'Выбрать дату', exact: true })
                .click();
            await calendar
                .getByRole('gridcell', { name: /^2 декабря 2026/ })
                .click();
            await calendar
                .getByRole('gridcell', { name: /^2 декабря 2026/ })
                .click();
            await calendar
                .getByRole('button', { name: 'Применить период', exact: true })
                .click();
            await expect(
                page.getByRole('button', { name: '02.12.2026', exact: true }),
            ).toHaveAttribute('aria-pressed', 'true');
            await page
                .getByRole('button', { name: '7 дней', exact: true })
                .click();
            await expect(
                page.getByRole('button', { name: 'Выбрать дату', exact: true }),
            ).toBeVisible();
            await expect(page).toHaveURL(/source=work&period=7$/);
            await expect(section).not.toHaveAttribute('aria-busy', 'true');
            expect(errors).toEqual([]);
        });
    }
}
