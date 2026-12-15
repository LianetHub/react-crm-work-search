import { apiPath } from '../support/api-path';
import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';
import { resumeExample } from '../support/contract-examples';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`queue rows and pagination / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            test.setTimeout(90000);
            await page.setViewportSize({ width, height: 900 });
            await page.addInitScript(
                (theme) => localStorage.setItem('crm-theme', theme),
                theme,
            );
            const liveRequests: string[] = [];
            page.on('request', (request) => {
                const url = new URL(request.url());
                if (
                    apiPath(url) === '/api/v1/admin/resumes/' &&
                    request.method() === 'GET'
                ) {
                    liveRequests.push(url.searchParams.get('page_size') ?? '');
                }
            });
            await login(page, 'admin');
            await expect(
                page.getByRole('button', { name: 'Work.ua', exact: true }),
            ).toBeVisible();
            await page.route('**/api/v1/admin/cities/?*', (route) =>
                route.fulfill({
                    json: {
                        work_ua: {
                            current_page: 1,
                            total_pages: 1,
                            page_size: 100,
                            items_on_page: 1,
                            count: 1,
                            next: null,
                            previous: null,
                            results: [
                                {
                                    id: 12,
                                    name: 'Київ',
                                    enabled: true,
                                    is_hidden: false,
                                    source_id: 'kyiv',
                                    processed_at: null,
                                    remote: false,
                                    age_from: null,
                                    age_to: null,
                                    pending_resumes_count: 21,
                                },
                            ],
                        },
                    },
                }),
            );
            const records = Array.from({ length: 21 }, (_, index) => ({
                ...resumeExample,
                id: 900000 + index,
                full_name: `Тестовое резюме ${index + 1}`,
                source: 'work_ua',
                search_city_id: 12,
                phone: null,
                photo_url: null,
                accepted_at: null,
                is_trash: false,
            }));
            await page.route('**/api/v1/admin/resumes/?*', async (route) => {
                expect(route.request().method()).toBe('GET');
                const url = new URL(route.request().url());
                const pageSize = Number(url.searchParams.get('page_size'));
                expect([1, 5, 10, 20, 50, 100]).toContain(pageSize);
                const currentPage = Number(url.searchParams.get('page') ?? 1);
                const results = records.slice(
                    (currentPage - 1) * pageSize,
                    currentPage * pageSize,
                );
                const totalPages = Math.ceil(records.length / pageSize);
                await route.fulfill({
                    json: {
                        count: records.length,
                        results,
                        current_page: currentPage,
                        total_pages: totalPages,
                        page_size: pageSize,
                        items_on_page: results.length,
                        next:
                            currentPage < totalPages
                                ? `${url.origin}${url.pathname}?page=${currentPage + 1}&page_size=${pageSize}`
                                : null,
                        previous:
                            currentPage > 1
                                ? `${url.origin}${url.pathname}?page=${currentPage - 1}&page_size=${pageSize}`
                                : null,
                    },
                });
            });
            await page.route('**/api/v1/admin/resumes/9*/', (route) =>
                route.fulfill({
                    json: records.find((row) =>
                        new URL(route.request().url()).pathname.endsWith(
                            '/' + row.id + '/',
                        ),
                    ),
                }),
            );
            await page.goto('/admin/resumes?city=12&source=work');
            const rows = page.locator(
                width < 1024 ? '[data-queue-mobile-row]' : '[data-queue-row]',
            );
            await expect(rows).toHaveCount(20);
            await expect(rows.first()).toContainText('Work.ua');
            await expect(rows.nth(1)).toContainText('Work.ua');
            await expect(
                page.getByText('Открыть и обработать', { exact: true }),
            ).toHaveCount(0);
            if (width >= 1024) {
                await expect(page.getByRole('columnheader')).toHaveText([
                    'Резюме',
                    'Город / возраст',
                    'Поступило',
                    'Источник',
                ]);
            }
            await expect(
                page
                    .getByText('1–20 из 21 резюме', { exact: true })
                    .filter({ visible: true }),
            ).toBeVisible();
            expect(
                await page.evaluate(
                    () =>
                        document.documentElement.scrollWidth <=
                        window.innerWidth,
                ),
            ).toBe(true);
            await page.screenshot({
                path: info.outputPath('queue.png'),
                fullPage: true,
            });
            const firstId = await rows
                .first()
                .getAttribute(
                    width < 1024 ? 'data-queue-mobile-row' : 'data-queue-row',
                );
            if (width < 1024) {
                await rows
                    .first()
                    .getByText('Work.ua', { exact: false })
                    .click();
            } else {
                await rows.first().getByRole('cell').last().click();
            }
            await expect(page).toHaveURL(
                new RegExp(`/admin/resumes/${firstId}\\?`),
            );
            await expect(
                page.getByRole('heading', {
                    name: 'Модерация резюме',
                    exact: true,
                }),
            ).toBeVisible();
            await page.goBack();
            await expect(rows).toHaveCount(20);
            await page
                .getByRole('button', { name: 'Вперёд', exact: true })
                .filter({ visible: true })
                .click();
            await expect(page).toHaveURL(/page=2/);
            await expect(rows).toHaveCount(1);
            await expect(
                page
                    .getByText('21–21 из 21 резюме', { exact: true })
                    .filter({ visible: true }),
            ).toBeVisible();
            await expect(
                page
                    .getByRole('button', { name: 'Вперёд', exact: true })
                    .filter({ visible: true }),
            ).toBeDisabled();
            const lastLink =
                width < 1024 ? rows.first() : rows.first().getByRole('link');
            await lastLink.focus();
            await page.keyboard.press('Enter');
            await expect(page).toHaveURL(/\/admin\/resumes\/900020\?.*page=2/);
            await expect(
                page.getByRole('heading', {
                    name: 'Модерация резюме',
                    exact: true,
                }),
            ).toBeVisible();
            await page.goBack();
            await expect(rows).toHaveCount(1);
            await page
                .getByRole('button', { name: 'Назад', exact: true })
                .filter({ visible: true })
                .click();
            await expect(rows).toHaveCount(20);
            await expect(page).not.toHaveURL(/page=2/);
            const sizeSelect = page
                .getByRole('combobox', { name: 'Показывать по:' })
                .filter({ visible: true });
            for (const size of [5, 10, 50, 100]) {
                await sizeSelect.click();
                await page
                    .getByRole('option', { name: String(size), exact: true })
                    .click();
                await expect(rows).toHaveCount(Math.min(size, records.length));
                await expect(page).toHaveURL(
                    new RegExp(`pageSize=${size}(?:&|$)`),
                );
                await expect.poll(() => liveRequests.at(-1)).toBe('100');
            }
            await sizeSelect.click();
            await page.getByRole('option', { name: '5', exact: true }).click();
            await expect(rows).toHaveCount(5);
            await page
                .getByRole('button', { name: 'Страница 2', exact: true })
                .filter({ visible: true })
                .click();
            await expect(page).toHaveURL(/page=2/);
            await sizeSelect.click();
            await page.getByRole('option', { name: '10', exact: true }).click();
            await expect(page).not.toHaveURL(/page=2/);
            await expect(rows).toHaveCount(10);
            await rows.first().click();
            await expect(page).toHaveURL(
                /\/admin\/resumes\/900000\?.*pageSize=10/,
            );
            await page.goBack();
            await expect(rows).toHaveCount(10);
            await sizeSelect.scrollIntoViewIfNeeded();
            await page.screenshot({ path: info.outputPath('page-size.png') });
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
        });
    }
}
