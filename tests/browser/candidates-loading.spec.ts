import { apiPath } from '../support/api-path';
import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';
import { resumeExample } from '../support/contract-examples';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440, 3200]) {
        test(`candidate list and preview load together / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            test.setTimeout(90000);
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            const errors: string[] = [];
            page.on('pageerror', (error) => errors.push(error.message));
            const records = [0, 1].map((index) => ({
                ...resumeExample,
                id: 900001 + index,
                full_name: `Проверка загрузки ${index + 1}`,
                job_title: 'Менеджер',
                residence_city: 'Киев',
                photo_url: null,
                phone: null,
            }));
            let hold = false;
            const noteUnavailable = theme === 'dark' && width === 1440;
            let statusRequested = false;
            let noteRequested = false;
            let releaseStatus!: () => void;
            let releaseNote!: () => void;
            const statusGate = new Promise<void>((resolve) => {
                releaseStatus = resolve;
            });
            const noteGate = new Promise<void>((resolve) => {
                releaseNote = resolve;
            });
            // Published DTO examples stay inside this browser test. No candidate writes.
            await page.route('**/api/v1/client/resumes/**', async (route) => {
                const url = new URL(route.request().url());
                if (apiPath(url) === '/api/v1/client/resumes/') {
                    expect(url.searchParams.has('q')).toBe(false);
                    await route.fulfill({
                        json: {
                            count: records.length,
                            next: null,
                            previous: null,
                            results: records,
                            current_page: 1,
                            total_pages: 1,
                            page_size: 5,
                            items_on_page: records.length,
                        },
                    });
                } else if (/\/(status|note)\/$/.test(url.pathname)) {
                    expect(route.request().method()).toBe('GET');
                    const isStatus = url.pathname.endsWith('/status/');
                    if (hold && url.pathname.includes('/900001/')) {
                        if (isStatus) {
                            statusRequested = true;
                            await statusGate;
                        } else {
                            noteRequested = true;
                            await noteGate;
                            if (noteUnavailable) {
                                await route.fulfill({
                                    status: 503,
                                    json: { detail: 'Service unavailable' },
                                });
                                return;
                            }
                        }
                    }
                    await route.fulfill({
                        json: isStatus ? { status: 'viewed' } : { comment: '' },
                    });
                } else {
                    await route.continue();
                }
            });
            await login(page, 'client');
            hold = true;
            await page.goto('/app/candidates?q=legacy-search');
            await expect(
                page.getByRole('heading', { name: /^Кандидаты/ }),
            ).toBeVisible({ timeout: 45000 });
            await expect(
                page.getByPlaceholder('Сервер не поддерживает текстовый поиск'),
            ).toHaveCount(0);
            await expect(
                page.getByPlaceholder('Имя или должность'),
            ).toHaveCount(0);
            const table = page.locator('[data-candidate-table]');
            if (width >= 1024) {
                await expect
                    .poll(() => statusRequested && noteRequested)
                    .toBe(true);
                const loading = page.getByLabel('Загрузка списка кандидатов', {
                    exact: true,
                });
                await expect(loading).toBeVisible();
                const blocks = loading.locator(
                    ':scope > .crm-layout > [aria-busy="true"]',
                );
                const heights = await blocks.evaluateAll((nodes) =>
                    nodes.map((node) => node.getBoundingClientRect().height),
                );
                expect(heights).toHaveLength(2);
                expect
                    .soft(Math.abs(heights[0]! - heights[1]!))
                    .toBeLessThanOrEqual(1);
                await page.screenshot({
                    path: info.outputPath('loading.png'),
                    fullPage: true,
                });
                // The list's minimum skeleton time has passed, but preview requests are still pending.
                await page.waitForTimeout(3500);
                await expect.soft(table).toHaveCount(0);
                releaseStatus();
                await page.waitForTimeout(100);
                await expect.soft(table).toHaveCount(0);
                releaseNote();
                await expect(table).toBeVisible();
                await expect(
                    page.getByRole('textbox', { name: 'Текст заметки' }),
                ).toBeVisible();
                if (noteUnavailable) {
                    await expect(
                        page.getByRole('textbox', { name: 'Текст заметки' }),
                    ).toBeDisabled();
                    await expect(page.getByRole('alert')).toContainText(
                        'Не удалось загрузить заметку.',
                    );
                    await expect(
                        page.getByRole('button', {
                            name: 'Повторить загрузку заметки',
                        }),
                    ).toBeVisible();
                }
                await expect(
                    page.getByLabel('Загрузка превью', { exact: true }),
                ).toHaveCount(0);
                if (width > 1450) {
                    const headers = await table
                        .getByText('Кандидат', { exact: true })
                        .locator('..')
                        .locator(':scope > span')
                        .evaluateAll((nodes) =>
                            nodes.map((node) => node.getBoundingClientRect().x),
                        );
                    const cells = await table
                        .locator('[data-candidate-row] button')
                        .first()
                        .locator(':scope > .crm-content:not(:first-child)')
                        .evaluateAll((nodes) =>
                            nodes.map((node) => node.getBoundingClientRect().x),
                        );
                    expect(headers).toHaveLength(4);
                    expect(cells).toHaveLength(4);
                    headers.forEach((left, index) =>
                        expect
                            .soft(Math.abs(left - cells[index]!))
                            .toBeLessThanOrEqual(1),
                    );
                }
                await table
                    .getByRole('button', { name: /Проверка загрузки 2/ })
                    .click();
                await expect(table).toBeVisible();
                await expect(
                    page.getByRole('heading', { name: 'Проверка загрузки 2' }),
                ).toBeVisible();
            } else {
                await expect(page.locator('[data-candidate-row]')).toHaveCount(
                    2,
                );
                await expect(table).toHaveCount(0);
                releaseStatus();
                releaseNote();
                await page
                    .getByRole('button', { name: 'Фильтры', exact: true })
                    .click();
                const filters = page.getByRole('dialog', {
                    name: 'Фильтры',
                    exact: true,
                });
                await expect(
                    filters.getByRole('combobox', {
                        name: 'Город',
                        exact: true,
                    }),
                ).toBeVisible();
                await expect(
                    filters.getByRole('combobox', {
                        name: 'Статус',
                        exact: true,
                    }),
                ).toBeVisible();
                await expect(filters.getByRole('textbox')).toHaveCount(0);
                await filters
                    .getByRole('button', { name: 'Применить', exact: true })
                    .click();
                await expect(filters).toHaveCount(0);
            }
            expect(
                await page.evaluate(
                    () =>
                        document.documentElement.scrollWidth <=
                        window.innerWidth + 1,
                ),
            ).toBe(true);
            expect(errors).toEqual([]);
            await page.screenshot({
                path: info.outputPath('candidates.png'),
                fullPage: true,
            });
        });
    }
}
