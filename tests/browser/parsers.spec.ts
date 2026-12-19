import { test, expect, type Page } from '@playwright/test';
import spec from '../../scripts/contracts/openapi.json' with { type: 'json' };
import { apiPath } from '../support/api-path';

const stats = Object.values(
    spec.paths['/api/v1/admin/resumes/statistics/'].get.responses['200']
        .content['application/json'].examples,
)[0].value;
const stamp = '2026-12-19T10:00:00Z';
const city = {
    id: 17,
    name: 'Київ',
    is_hidden: false,
    source_id: 'kyiv',
    enabled: true,
    remote: false,
    processed_at: null,
    pending_resumes_count: 0,
    age_from: 18,
    age_to: 60,
};
function list(results: unknown[], size = 9) {
    return {
        results,
        count: results.length,
        page_size: size,
        current_page: 1,
        total_pages: 1,
        items_on_page: results.length,
        next: null,
        previous: null,
    };
}

async function setup(
    page: Page,
    theme: string,
    staff = true,
    superuser = true,
    active = true,
) {
    await page.addInitScript((value) => {
        localStorage.setItem('crm-theme', value);
        localStorage.setItem('crm-refresh', 'fixture');
    }, theme);
    let account = {
        id: 12,
        username: 'test@example.test',
        authorized_at: null,
    };
    let exists = true;
    let running = false;
    const calls: {
        path: string;
        method: string;
        query: Record<string, string>;
        body: unknown;
    }[] = [];
    const button = (name: string) =>
        page.getByRole('button', { name, exact: true });
    await page.route('**/api/v1/**', async (route) => {
        const request = route.request();
        const url = new URL(request.url());
        const path = apiPath(url).replace('/api/v1/', '');
        const json = (data: unknown, status = 200) =>
            route.fulfill({
                json: data,
                status,
                headers: {
                    'X-Request-ID': 'req-test',
                    'Access-Control-Expose-Headers': 'X-Request-ID',
                },
            });
        const empty = () => route.fulfill({ status: 204, body: '' });
        if (path === 'token/refresh/') {
            return json({ access: 'test-access' });
        }
        if (path === 'users/me/') {
            return json({
                id: 1,
                username: 'staff',
                is_active: active,
                is_staff: staff,
                is_superuser: superuser,
                groups: [],
                user_permissions: [],
                active_subscriptions: [],
            });
        }
        if (path === 'admin/resumes/statistics/') {
            return json(stats);
        }
        if (path === 'admin/cities/') {
            return json({
                [url.searchParams.get('source')!]: list([city], 100),
            });
        }
        expect(request.headers().authorization).toBe('Bearer test-access');
        const method = request.method();
        const query = Object.fromEntries(url.searchParams);
        const body = request.postDataJSON();
        calls.push({
            path,
            method,
            query,
            body: body?.password ? 'credentials' : body,
        });
        if (path === 'admin/resumes/processing-statistics/') {
            return json({
                source: 'all',
                city_id: null,
                start_at: stamp,
                end_at: '2026-12-19T11:00:00Z',
                resume_count: 9,
                average_seconds: 2.5,
            });
        }
        if (path === 'admin/parsers/error-statistics/') {
            if (query.account_id) {
                return json({ detail: 'Сводка недоступна' }, 503);
            }
            return json({
                start_at: stamp,
                end_at: '2026-12-19T11:00:00Z',
                count: 2,
                by_category: { timeout: 2 },
                sources: [
                    {
                        source: 'robota_ua',
                        count: 2,
                        by_category: { timeout: 2 },
                        by_parser_type: { city: 2 },
                        cities: [
                            {
                                city_id: null,
                                name: null,
                                by_category: { timeout: 2 },
                                source_city: 'Київ (источник)',
                                count: 2,
                            },
                        ],
                        accounts: [
                            {
                                account_id: 12,
                                by_category: { timeout: 2 },
                                account_username: account.username,
                                count: 2,
                            },
                        ],
                    },
                ],
            });
        }
        if (path === 'admin/parsers/instances/') {
            if (method === 'POST') {
                running = true;
                return json(
                    {
                        id: 46,
                        pid: 911,
                        source: 'work_ua',
                        parser_type: 'city',
                        last_heartbeat_at: null,
                    },
                    201,
                );
            }
            return json(
                list(
                    running
                        ? [
                              {
                                  id: 46,
                                  pid: 911,
                                  source: 'work_ua',
                                  parser_type: 'city',
                                  last_heartbeat_at: null,
                                  started_at: stamp,
                                  status: 'starting',
                              },
                          ]
                        : [],
                ),
            );
        }
        if (path === 'admin/parsers/instances/46/' && method === 'DELETE') {
            running = false;
            return empty();
        }
        if (path === 'admin/parsers/robota-accounts/') {
            if (method === 'POST') {
                if (body.username === 'taken') {
                    return json({ username: ['Такой логин уже есть'] }, 400);
                }
                exists = true;
                account = { ...account, username: body.username };
                return json(account, 201);
            }
            return json(list(exists ? [account] : [], Number(query.page_size)));
        }
        if (path === 'admin/parsers/robota-accounts/12/') {
            if (method === 'DELETE') {
                exists = false;
                return empty();
            }
            if (method === 'PATCH') {
                account = { ...account, username: body.username };
            }
            return json(account);
        }
        return json({}, 404);
    });
    await page.goto('/admin/statistics');
    await expect(
        page.getByRole('heading', {
            name:
                staff && superuser && active
                    ? 'Статистика'
                    : 'Нет доступа к этому разделу',
            exact: true,
        }),
    ).toBeVisible();
    return { calls, button };
}

for (const flags of [
    [true, false, true],
    [false, true, true],
    [true, true, false],
] as const) {
    test('Parser access ' + flags.join('-'), async ({ page }) => {
        const { calls } = await setup(page, 'light', ...flags);
        await expect(
            page.getByRole('link', { name: 'Статистика' }),
        ).toHaveCount(0);
        await expect(
            page.getByRole('group', { name: 'Раздел статистики' }),
        ).toHaveCount(0);
        expect(calls).toEqual([]);
    });
}

test('Parser conflict keeps the row, deleting the last instance returns to page one', async ({
    page,
}) => {
    const { button } = await setup(page, 'light');
    let conflict = true;
    let count = 10;
    const pages: number[] = [];
    await page.route('**/admin/parsers/instances/**', async (route) => {
        const request = route.request();
        if (request.method() === 'DELETE') {
            expect(request.url()).toContain('/instances/10/');
            if (conflict) {
                conflict = false;
                return route.fulfill({ status: 409, body: '' });
            }
            count--;
            return route.fulfill({ status: 204, body: '' });
        }
        const current = Number(new URL(request.url()).searchParams.get('page'));
        pages.push(current);
        const rows = Array.from({ length: count }, (_, index) => ({
            id: index + 1,
            pid: index + 33,
            source: 'robota_ua',
            parser_type: 'resume',
            started_at: stamp,
            last_heartbeat_at: stamp,
            status: 'running',
        }));
        const results = rows.slice((current - 1) * 9, current * 9);
        return route.fulfill({
            json: {
                ...list(results),
                count,
                current_page: current,
                total_pages: Math.ceil(count / 9),
            },
        });
    });
    await button('Экземпляры парсеров').click();
    await button('Страница 2').click();
    await button('Остановить').click();
    await button('Удалить').click();
    await expect(page.getByText(/409.*PID/)).toBeVisible();
    await expect(page.getByRole('dialog')).toBeVisible();
    await button('Удалить').click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('article')).toHaveCount(9);
    await expect(button('Страница 2')).toHaveCount(0);
    expect(pages).toEqual([1, 2, 1]);
});

for (const [theme, width] of [
    ['light', 1586],
    ['dark', 390],
    ['light', 360],
    ['dark', 1280],
] as const) {
    test('Parser workflow ' + theme + ' ' + width, async ({ page }, info) => {
        await page.setViewportSize({ width, height: 960 });
        const { calls, button } = await setup(page, theme);
        async function snapshot(name: string) {
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
            await page.screenshot({
                path: info.outputPath(name + '.png'),
                fullPage: true,
            });
        }
        await button('Статистика парсеров').click();
        await expect(page.getByText('2,5 с', { exact: true })).toBeVisible();
        await expect(page.getByText('Київ (источник)')).toBeVisible();
        await snapshot('report');
        await page.getByLabel('Начало, UTC').fill('2026-12-19T10:05');
        await button('Применить фильтры').click();
        await expect(page.getByText(/Укажите обе даты/)).toBeVisible();
        await page.getByLabel('Конец, UTC').fill('2026-12-19T11:05');
        await page.locator('#report-city').click();
        await page.getByRole('option', { name: 'Київ' }).click();
        await page.locator('#report-account').click();
        await page.getByRole('option', { name: 'test@example.test' }).click();
        await button('Применить фильтры').click();
        await expect(page.getByText(/503.*req-test/)).toBeVisible();
        await expect(page.getByText('2,5 с', { exact: true })).toBeVisible();
        const filters = {
            city_id: '17',
            start_at: '2026-12-19T10:05:00.000Z',
            end_at: '2026-12-19T11:05:00.000Z',
        };
        expect(
            calls.findLast((call) =>
                call.path.endsWith('processing-statistics/'),
            )?.query,
        ).toEqual(filters);
        expect(
            calls.findLast((call) => call.path.endsWith('error-statistics/'))
                ?.query,
        ).toEqual({ ...filters, account_id: '12' });

        await button('Экземпляры парсеров').click();
        await button('Запустить').click();
        await expect(page.getByText('Ожидает первый сигнал')).toBeVisible();
        await snapshot('instances');
        await button('Остановить').click();
        await page
            .getByRole('dialog')
            .getByRole('button', { name: 'Удалить' })
            .click();
        await expect(page.getByText('Нет экземпляров')).toBeVisible();
        expect(
            calls
                .filter((call) => call.path.includes('instances/'))
                .map((call) => call.method),
        ).toEqual(['GET', 'POST', 'GET', 'DELETE', 'GET']);

        await button('Аккаунты Robota.ua').click();
        await button('Изменить').click();
        await expect(page.getByLabel('Логин')).toHaveValue('test@example.test');
        await page.getByLabel('Логин').fill('new@example.test');
        await button('Сохранить').click();
        await expect(
            page.getByRole('heading', { name: 'new@example.test' }),
        ).toBeVisible();
        expect(calls.find((call) => call.method === 'PATCH')?.body).toEqual({
            username: 'new@example.test',
        });
        await snapshot('accounts');
        await button('Удалить').click();
        await page
            .getByRole('dialog')
            .getByRole('button', { name: 'Удалить' })
            .click();
        await expect(page.getByText('Нет аккаунтов')).toBeVisible();
        await button('Добавить аккаунт').click();
        await page.getByLabel('Логин').fill('taken');
        await page.locator('#robota-password').fill('fixture-only');
        await button('Создать').click();
        await expect(
            page.getByRole('dialog').getByText('Такой логин уже есть'),
        ).toBeVisible();
        await page.getByLabel('Логин').fill('created@example.test');
        await button('Создать').click();
        await expect(
            page.getByRole('heading', { name: 'created@example.test' }),
        ).toBeVisible();
    });
}
