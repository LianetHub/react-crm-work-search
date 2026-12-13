import { apiPath } from '../support/api-path';
import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';
import { resumeExample } from '../support/contract-examples';

function list(results: unknown[], count = results.length, pageSize = 20) {
    return {
        count,
        results,
        current_page: 1,
        total_pages: Math.max(1, Math.ceil(count / pageSize)),
        page_size: pageSize,
        items_on_page: results.length,
        next: null,
        previous: null,
    };
}

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`existing API: city and status counts / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            await page.setViewportSize({ width, height: 1100 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            let release!: () => void;
            const gate = new Promise<void>((resolve) => {
                release = resolve;
            });
            const cityCalls: URL[] = [];
            await page.route('**/api/v1/client/resumes/**', async (route) => {
                const url = new URL(route.request().url());
                expect(route.request().method()).toBe('GET');
                if (apiPath(url) === '/api/v1/client/resumes/') {
                    if (
                        url.searchParams.get('page_size') === '1' &&
                        url.searchParams.has('status')
                    ) {
                        await gate;
                        await route.fulfill({
                            json: list(
                                [],
                                url.searchParams.get('status') === 'callback'
                                    ? 12
                                    : 0,
                                1,
                            ),
                        });
                    } else {
                        const city = url.searchParams.get('residence_city');
                        if (city) {
                            cityCalls.push(url);
                        }
                        await route.fulfill({
                            json: list(
                                [
                                    {
                                        ...resumeExample,
                                        id: city ? 900002 : 900001,
                                        full_name: city
                                            ? 'Кандидат города'
                                            : 'Кандидат исходный',
                                        photo_url: null,
                                        residence_city:
                                            city || 'Кам’янець-Подільський',
                                    },
                                ],
                                1,
                                5,
                            ),
                        });
                    }
                } else if (url.pathname.endsWith('/status/')) {
                    await route.fulfill({ json: { status: 'viewed' } });
                } else if (url.pathname.endsWith('/note/')) {
                    await route.fulfill({ json: { comment: '' } });
                } else {
                    await route.continue();
                }
            });
            await login(page, 'client');
            await expect(
                page.getByText('Кандидат исходный').first(),
            ).toBeVisible();
            if (width > 1024) {
                const chips = page.getByRole('group', {
                    name: 'Статусы кандидатов',
                });
                await expect(chips.getByRole('button')).toHaveCount(23);
                await expect(chips.getByRole('status')).toHaveCount(25);
                await expect(
                    chips.getByRole('button', {
                        name: /^Перезвон/,
                    }),
                ).toBeVisible();
            }
            release();
            if (width > 1024) {
                await expect(
                    page.getByRole('button', {
                        name: 'Перезвон (думает) 12',
                        exact: true,
                    }),
                ).toBeVisible();
                await expect(
                    page
                        .getByRole('group', { name: 'Статусы кандидатов' })
                        .getByRole('button'),
                ).toHaveCount(2);
            } else {
                await page
                    .getByRole('button', { name: 'Фильтры', exact: true })
                    .click();
            }
            await page
                .getByRole('combobox', { name: 'Город', exact: true })
                .click();
            await page
                .getByRole('option', {
                    name: 'Кам’янець-Подільський',
                    exact: true,
                })
                .click();
            if (width <= 1024) {
                await page
                    .getByRole('dialog')
                    .getByRole('button', { name: 'Применить', exact: true })
                    .click();
            }
            await expect.poll(() => cityCalls.length).toBeGreaterThan(0);
            expect(cityCalls[0].searchParams.get('page')).toBe('1');
            expect(cityCalls[0].searchParams.get('residence_city')).toBe(
                'Кам’янець-Подільський',
            );
            await expect(
                page.getByText('Кандидат города').first(),
            ).toBeVisible();
            expect(new URL(page.url()).searchParams.get('city')).toBe(
                'Кам’янець-Подільський',
            );
            if (width > 1024) {
                await expect(page).toHaveURL(/selected=900002/);
            }
            await page.screenshot({
                path: info.outputPath('city-counts.png'),
                fullPage: true,
                animations: 'disabled',
            });
            // The same city field is available in the carousel filter sheet.
            if (width > 1024) {
                await page
                    .getByRole('radio', { name: 'Карусель', exact: true })
                    .click();
                await page
                    .getByRole('button', { name: 'Фильтры', exact: true })
                    .click();
                await expect(
                    page
                        .getByRole('dialog')
                        .getByRole('combobox', { name: 'Город', exact: true }),
                ).toHaveText('Кам’янець-Подільський');
                await page
                    .getByRole('dialog')
                    .getByRole('button', { name: 'Сбросить', exact: true })
                    .click();
                await page
                    .getByRole('dialog')
                    .getByRole('button', { name: 'Применить', exact: true })
                    .click();
                await expect
                    .poll(() => new URL(page.url()).searchParams.get('city'))
                    .toBeNull();
            }
        });

        test(`existing API: queue summary and last action / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            await page.setViewportSize({ width, height: 1100 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            await page.route('**/api/v1/admin/resumes/**', async (route) => {
                const url = new URL(route.request().url());
                expect(route.request().method()).toBe('GET');
                if (url.pathname.endsWith('/statistics/')) {
                    expect(
                        Date.parse(url.searchParams.get('start_at')!),
                    ).toBeLessThan(Date.parse(url.searchParams.get('end_at')!));
                    await route.fulfill({
                        json: {
                            source: 'all',
                            start_at: url.searchParams.get('start_at'),
                            end_at: url.searchParams.get('end_at'),
                            manually_approved: 4,
                            automatically_approved: 3,
                            total_approved: 7,
                            pending_approval: 99,
                        },
                    });
                } else {
                    await route.fulfill({
                        json: list(
                            [1, 2, 3].map((n) => ({
                                ...resumeExample,
                                id: 900000 + n,
                                full_name: `Проверка журнала ${n}`,
                                accepted_at: null,
                                filled_at: null,
                                photo_url: null,
                            })),
                            17,
                        ),
                    });
                }
            });
            await page.route('**/api/v1/admin/audit-logs/**', async (route) => {
                const query = new URL(route.request().url()).searchParams;
                expect(query.get('object_type')).toBe('resume');
                expect(query.get('page_size')).toBe('1');
                const id = Number(query.get('object_id'));
                if (id === 900003) {
                    await route.fulfill({
                        status: 503,
                        json: { detail: 'Журнал временно недоступен' },
                    });
                } else {
                    await route.fulfill({
                        json: list(
                            id === 900001
                                ? [
                                      {
                                          id: 1,
                                          occurred_at: '2026-12-08T09:30:00Z',
                                          user: {
                                              id: 1,
                                              username: 'audit-check',
                                          },
                                          event: 'resume.created',
                                          object_type: 'resume',
                                          object_id: id,
                                          request_id: 'browser-check',
                                          body: {},
                                      },
                                  ]
                                : [],
                            id === 900001 ? 1 : 0,
                            1,
                        ),
                    });
                }
            });
            await login(page);
            await expect(
                page
                    .getByText('Ожидают проверки', { exact: true })
                    .locator('..'),
            ).toContainText('17');
            await expect(
                page
                    .getByText('Одобрено сегодня', { exact: true })
                    .locator('..'),
            ).toContainText('7');
            await expect(
                page.getByText('Пропущено', { exact: true }),
            ).toHaveCount(0);
            await page.screenshot({
                path: info.outputPath('summary.png'),
                fullPage: true,
                animations: 'disabled',
            });
            for (let n = 1; n <= 3; n++) {
                await page
                    .locator(
                        width < 1024
                            ? '[data-queue-mobile-row]'
                            : '[data-queue-row]',
                    )
                    .nth(n - 1)
                    .click();
                const decision = page.getByRole('complementary', {
                    name: 'Решение администратора',
                });
                await expect(decision).toBeVisible();
                if (n === 1) {
                    await expect(decision).toContainText('audit-check');
                    await expect(decision).toContainText(
                        'Резюме добавлено вручную',
                    );
                    await page.screenshot({
                        path: info.outputPath('last-action.png'),
                        fullPage: true,
                        animations: 'disabled',
                    });
                } else {
                    await expect(
                        decision.getByRole('heading', {
                            name: 'Последнее действие',
                        }),
                    ).toHaveCount(0);
                    await expect(decision).not.toContainText('audit-check');
                }
                await page
                    .getByRole('button', { name: 'К очереди', exact: true })
                    .click();
            }
        });
    }
}
