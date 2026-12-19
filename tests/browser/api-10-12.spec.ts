import { apiPath } from '../support/api-path';
import { expect, test, type Page } from '@playwright/test';
import spec from '../../scripts/contracts/openapi.json' with { type: 'json' };

const resumeExample = Object.values(
    spec.paths['/api/v1/admin/resumes/{id}/'].get.responses['200'].content[
        'application/json'
    ].examples,
)[0].value;
const stats = Object.values(
    spec.paths['/api/v1/admin/resumes/statistics/'].get.responses['200']
        .content['application/json'].examples,
)[0].value;
function reportRows(source: string, total: number) {
    const names = source === 'all' ? ['work_ua', 'robota_ua'] : [source];
    const amount = total / names.length;
    return {
        new_count: total,
        duplicate_count: 0,
        sources: names.map((name) => ({
            source: name,
            manually_approved: amount,
            automatically_approved: 0,
            pending_approval: 0,
            total_approved: amount,
            new_count: amount,
            duplicate_count: 0,
            cities: [],
        })),
    };
}
const stamp = '2026-12-10T10:00:00Z';

test('Statistics reload and window focus do not duplicate requests', async ({
    page,
}) => {
    const fixture = await setup(page, 'admin');
    const sources: string[] = [];
    await page.route('**/api/v1/admin/resumes/statistics/**', async (route) => {
        const query = new URL(route.request().url()).searchParams;
        const source = query.get('source')!;
        sources.push(source);
        const total = source === 'all' ? 2 : 1;
        await route.fulfill({
            json: {
                source,
                start_at: query.get('start_at'),
                end_at: query.get('end_at'),
                ...reportRows(source, total),
                manually_approved: total,
                automatically_approved: 0,
                pending_approval: 0,
                total_approved: total,
            },
        });
    });
    await page.goto('/admin/statistics?source=all&period=7');
    const total = page
        .locator('[data-statistics] article')
        .filter({
            has: page.getByRole('heading', {
                name: 'Всего одобрено',
                exact: true,
            }),
        })
        .locator('strong');
    await expect(total).toHaveText('2');
    sources.length = 0;
    fixture.requests.length = 0;
    await page.reload();
    await expect(total).toHaveText('2');
    expect(sources.toSorted()).toEqual(['all']);
    expect(
        fixture.requests.filter((request) =>
            request.path.endsWith('/users/me/'),
        ),
    ).toHaveLength(1);
    await page.evaluate(() => {
        window.dispatchEvent(new Event('blur'));
        window.dispatchEvent(new Event('focus'));
    });
    await page.waitForLoadState('networkidle');
    expect(sources.toSorted()).toEqual(['all']);
});

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`Statistics period switch / ${theme} / ${width}`, async ({
            page,
        }) => {
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            await setup(page, 'admin');
            await page.clock.setFixedTime(new Date('2026-12-10T12:00:00Z'));
            const requests: Record<string, string>[] = [];
            let release!: () => void;
            const pending = new Promise<void>((resolve) => {
                release = resolve;
            });
            await page.route(
                '**/api/v1/admin/resumes/statistics/**',
                async (route) => {
                    const query = Object.fromEntries(
                        new URL(route.request().url()).searchParams,
                    );
                    requests.push(query);
                    if (query.start_at === '2026-12-09T12:00:00.000Z')
                        await pending;
                    const hours =
                        (Date.parse(query.end_at) -
                            Date.parse(query.start_at)) /
                        3600000;
                    await route.fulfill({
                        json: {
                            source: query.source,
                            start_at: query.start_at,
                            end_at: query.end_at,
                            ...reportRows(query.source, hours),
                            manually_approved: hours,
                            automatically_approved: 0,
                            pending_approval: 0,
                            total_approved: hours,
                        },
                    });
                },
            );
            await page.goto('/admin/statistics?source=robotaua&period=today');
            const total = page
                .locator('[data-statistics] article')
                .filter({
                    has: page.getByRole('heading', {
                        name: 'Всего одобрено',
                        exact: true,
                    }),
                })
                .locator('strong');
            const filters = page.getByRole('group', {
                name: 'Период статистики',
            });
            await expect(total).toHaveText('14');
            await filters
                .getByRole('button', { name: '1 день', exact: true })
                .click();
            try {
                await expect
                    .poll(() => requests.at(-1)?.start_at)
                    .toBe('2026-12-09T12:00:00.000Z');
                await expect(
                    page.getByLabel('Загрузка статистики', { exact: true }),
                ).toBeVisible();
                await expect(total).not.toHaveText('14');
            } finally {
                release();
            }
            await expect(total).toHaveText('24');
            for (const [period, label, startAt] of [
                ['2', '2 дня', '2026-12-08T12:00:00.000Z'],
                ['3', '3 дня', '2026-12-07T12:00:00.000Z'],
                ['7', '7 дней', '2026-12-03T12:00:00.000Z'],
                ['30', '30 дней', '2026-11-10T12:00:00.000Z'],
            ]) {
                await filters
                    .getByRole('button', { name: label, exact: true })
                    .click();
                await expect(page).toHaveURL(
                    new RegExp(`source=robotaua&period=${period}$`),
                );
                await expect(total).toHaveText(String(Number(period) * 24));
                expect(requests.at(-1)).toEqual({
                    source: 'robota_ua',
                    start_at: startAt,
                    end_at: '2026-12-10T12:00:00.000Z',
                });
            }
            await page.reload();
            await expect(
                filters.getByRole('button', { name: '30 дней', exact: true }),
            ).toHaveAttribute('aria-pressed', 'true');
            await expect(total).toHaveText('720');
            await filters
                .getByRole('button', { name: 'Сегодня', exact: true })
                .click();
            await expect(total).toHaveText('14');
            expect(requests.at(-1)).toEqual({
                source: 'robota_ua',
                start_at: '2026-12-09T22:00:00.000Z',
                end_at: '2026-12-10T12:00:00.000Z',
            });
        });

        test(`Statistics source switch / ${theme} / ${width}`, async ({
            page,
        }) => {
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            await setup(page, 'admin');
            let release!: () => void;
            const pending = new Promise<void>((resolve) => {
                release = resolve;
            });
            const sources: string[] = [];
            await page.route(
                '**/api/v1/admin/resumes/statistics/**',
                async (route) => {
                    const query = new URL(route.request().url()).searchParams;
                    const source = query.get('source')!;
                    sources.push(source);
                    if (source === 'robota_ua') await pending;
                    const count = source === 'robota_ua' ? 0 : 4;
                    await route.fulfill({
                        json: {
                            source,
                            start_at: query.get('start_at'),
                            end_at: query.get('end_at'),
                            ...reportRows(source, count),
                            manually_approved: count,
                            automatically_approved: 0,
                            pending_approval: 0,
                            total_approved: count,
                        },
                    });
                },
            );
            await page.goto('/admin/statistics?source=work&period=today');
            const section = page.locator('[data-statistics]');
            const total = section
                .locator('article')
                .filter({
                    has: page.getByRole('heading', {
                        name: 'Всего одобрено',
                        exact: true,
                    }),
                })
                .locator('strong');
            await expect(total).toHaveText('4');
            const filters = page.getByRole('group', {
                name: 'Источник статистики',
            });
            await filters
                .getByRole('button', { name: 'Robota.ua', exact: true })
                .click();
            await expect(page).toHaveURL(/source=robotaua&period=today$/);
            try {
                await expect
                    .poll(() => sources.includes('robota_ua'))
                    .toBe(true);
                await expect(
                    page.getByLabel('Загрузка статистики', { exact: true }),
                ).toBeVisible();
                await expect(total).not.toHaveText('4');
            } finally {
                release();
            }
            await expect(
                page.getByText('За этот период нет событий', { exact: true }),
            ).toBeVisible();
            if (width === 1440) await expect(total).toHaveText('0');
            await page.reload();
            await expect(
                filters.getByRole('button', { name: 'Robota.ua', exact: true }),
            ).toHaveAttribute('aria-pressed', 'true');
            await expect(
                page.getByText('За этот период нет событий', { exact: true }),
            ).toBeVisible();
            await filters
                .getByRole('button', { name: 'Все источники', exact: true })
                .click();
            await expect(total).toHaveText('4');
            expect(sources).toContain('all');
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
        });
    }
}

function list(
    results: unknown[],
    pageSize = 9,
    count = results.length,
    current = 1,
) {
    return {
        count,
        results,
        current_page: current,
        total_pages: Math.max(1, Math.ceil(count / pageSize)),
        page_size: pageSize,
        items_on_page: results.length,
        next: null,
        previous: null,
    };
}

async function setup(
    page: Page,
    role: 'client' | 'admin',
    superuser = true,
    initialStatus = 'new',
) {
    let callAt: string | null = null;
    let serverNow = Date.now();
    let read = false;
    let note = 'Сохранённая заметка';
    let status = initialStatus;
    let username = 'test_account';
    let staff = false;
    let rejected = false;
    const requests: { path: string; method: string; body: unknown }[] = [];
    const unexpected: string[] = [];
    const resume = {
        ...resumeExample,
        id: 12,
        search_city_id: 12,
        source: 'work_ua',
        full_name: 'Тестовый кандидат',
        phone: '+380501112233',
        residence_city: 'Київ',
        accepted_at: null,
        filled_at: null,
        is_trash: false,
        photo_url: null,
    };
    const subscriptions = [
        {
            id: 1,
            source: 'work_ua',
            starts_at: stamp,
            ends_at: '2030-12-20T10:00:00Z',
            created_at: stamp,
        },
    ];
    await page.route('**/api/v1/**', async (route) => {
        const url = new URL(route.request().url());
        const path = apiPath(url);
        const method = route.request().method();
        const body = route.request().postDataJSON();
        requests.push({ path, method, body });
        const json = (value: unknown, code = 200) =>
            route.fulfill({ status: code, json: value });
        const empty = () => route.fulfill({ status: 204, body: '' });
        if (path.endsWith('/token/'))
            return json({ access: 'test-access', refresh: 'test-refresh' });
        if (path.endsWith('/token/refresh/'))
            return json({ access: 'test-access' });
        if (path.endsWith('/users/me/'))
            return json({
                id: 1,
                username: 'test_user',
                is_active: true,
                is_staff: role === 'admin',
                is_superuser: role === 'admin' && superuser,
                groups: [],
                user_permissions: [],
                active_subscriptions: subscriptions,
            });
        if (path.endsWith('/new-counts/'))
            return json({ as_of: stamp, sources: [] });
        if (path.endsWith('/client/notifications/'))
            return json(
                list(
                    callAt && !read && Date.parse(callAt) - serverNow <= 300_000
                        ? [
                              {
                                  resume_id: 12,
                                  full_name: resume.full_name,
                                  job_title: resume.job_title,
                                  call_at: callAt,
                              },
                          ]
                        : [],
                ),
            );
        if (path.endsWith('/call-reminder/read/')) {
            read = true;
            return json({ call_at: callAt, call_reminder_read: read });
        }
        if (path.endsWith('/call/')) {
            if (method === 'PUT') {
                callAt = body.call_at;
                read = false;
            }
            return json({ call_at: callAt, call_reminder_read: read });
        }
        if (path.endsWith('/note/')) {
            if (method === 'DELETE') {
                note = '';
                return empty();
            }
            if (method === 'PATCH') note = body.comment;
            return json({ comment: note });
        }
        if (path.endsWith('/status/')) {
            if (method === 'PATCH') status = body.status;
            return json({ status });
        }
        const personal = {
            status_changed_at: null,
            comment: note,
            status,
            call_at: callAt,
            call_reminder_read: read,
        };
        if (path === '/api/v1/cities/')
            return json({
                work_ua: list(
                    [
                        { id: 12, name: 'Київ', source_id: 'kyiv' },
                        { id: 13, name: 'Львів', source_id: '' },
                    ],
                    100,
                ),
                robota_ua: list(
                    [{ id: 13, name: 'Львів', source_id: '199' }],
                    100,
                ),
            });
        if (path === '/api/v1/client/resumes/12/')
            return json({
                ...resume,
                duplicates: {
                    external_id: [],
                    same_source_phone: [],
                    other_source_phone: [],
                },
                visible_at: stamp,
                note: personal,
            });
        if (path === '/api/v1/client/resumes/') {
            const size = Number(url.searchParams.get('page_size')) || 5;
            const count =
                url.searchParams.has('status') &&
                url.searchParams.get('status') !== status
                    ? 0
                    : 1;
            return json(
                list(
                    count
                        ? [
                              {
                                  ...resume,
                                  duplicates: {
                                      external_id: [],
                                      same_source_phone: [],
                                      other_source_phone: [],
                                  },
                                  visible_at: stamp,
                                  note: personal,
                              },
                          ]
                        : [],
                    size,
                    count,
                ),
            );
        }
        if (path === '/api/v1/admin/resumes/statistics/') return json(stats);
        if (path === '/api/v1/admin/audit-logs/') return json(list([]));
        if (path === '/api/v1/admin/cities/') {
            const site = url.searchParams.get('source')!;
            if (url.searchParams.get('is_hidden') === 'true') {
                return json({ [site]: list([]) });
            }
            const city = {
                id: 12,
                name: 'Київ',
                enabled: true,
                remote: false,
                is_hidden: false,
                source_id: 'kyiv',
                age_from: null,
                age_to: null,
                processed_at: null,
                pending_resumes_count: rejected ? 0 : 1,
            };
            return json({
                [site]: list([
                    city,
                    {
                        ...city,
                        id: 13,
                        name: 'Львів',
                        pending_resumes_count: 0,
                    },
                    { ...city, id: 14, name: 'Одеса', enabled: false },
                ]),
            });
        }
        if (path === '/api/v1/admin/resumes/')
            return json(list(rejected ? [] : [resume], 20));
        if (path === '/api/v1/admin/resumes/12/trash/') {
            rejected = true;
            return json({ ...resume, is_trash: true });
        }
        if (path === '/api/v1/admin/resumes/12/') {
            if (method === 'DELETE') {
                rejected = true;
                return empty();
            }
            return json(resume);
        }
        const account = { id: 2, username, telegram: '', is_staff: staff };
        const managed = { ...account, date_joined: stamp, last_login: null };
        if (path === '/api/v1/admin/users/') {
            if (method === 'POST')
                return json(
                    {
                        ...managed,
                        username: body.username,
                        is_staff: body.is_staff,
                    },
                    201,
                );
            return json({
                admins: list([], 4),
                users: list(
                    [{ ...account, active_subscriptions: subscriptions }],
                    4,
                ),
            });
        }
        if (path === '/api/v1/admin/users/2/') {
            if (method === 'PATCH') {
                if ('username' in body) username = body.username;
                if ('is_staff' in body) staff = body.is_staff;
                return json({ ...managed, username, is_staff: staff });
            }
            return json({ ...account, active_subscriptions: subscriptions });
        }
        if (path === '/api/v1/admin/users/2/password/') return empty();
        unexpected.push(`${method} ${path}`);
        return json({ detail: 'Unexpected fixture request' }, 500);
    });
    await page.goto('/login');
    await page.getByLabel('Логин', { exact: true }).fill('test_user');
    await page.getByLabel('Пароль', { exact: true }).fill('test-password');
    await page.getByRole('button', { name: 'Войти в кабинет' }).click();
    await expect(page).toHaveURL(role === 'admin' ? /\/admin\// : /\/app\//);
    return {
        requests,
        unexpected,
        advanceToReminderWindow: () => {
            serverNow = Date.parse(callAt!) - 300_000;
        },
    };
}

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`API 10.12 client call / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            const fixture = await setup(page, 'client');
            let finishSave!: () => void;
            const saving = new Promise<void>((resolve) => {
                finishSave = resolve;
            });
            await page.route('**/client/resumes/12/call/', async (route) => {
                if (route.request().method() === 'PUT') {
                    await saving;
                }
                await route.fallback();
            });
            await page.goto('/app/candidates/12');
            await expect(
                page.getByText('Тестовый кандидат').first(),
            ).toBeVisible();
            await page
                .getByRole('button', { name: 'Напомнить о перезвоне' })
                .click();
            const preset = page.getByRole('button', { name: 'Через 15 минут' });
            await preset.hover();
            await expect(preset).toHaveCSS('cursor', 'pointer');
            await page
                .getByRole('button', { name: 'Поставить напоминание' })
                .click();
            await expect(
                page.getByRole('button', { name: 'Поставить напоминание' }),
            ).toHaveAttribute('aria-busy', 'true');
            await expect(preset).not.toHaveCSS('cursor', 'pointer');
            await expect(page.getByText('Ставим напоминание…')).toHaveCount(0);
            finishSave();
            await expect(
                page.getByRole('button', { name: /Запланирован на/ }),
            ).toBeVisible();
            await expect(
                page.getByRole('link', { name: 'Все предстоящие перезвоны' }),
            ).toHaveAttribute('href', '/app/notifications?view=upcoming');
            expect(
                fixture.requests.filter(
                    (item) =>
                        item.method === 'PATCH' &&
                        item.path.endsWith('/status/'),
                ),
            ).toHaveLength(0);
            await page.reload();
            await expect(
                page.getByRole('button', { name: /Запланирован на/ }),
            ).toBeVisible();
            await page.screenshot({
                path: info.outputPath('call.png'),
                fullPage: true,
            });
            if (width >= 1024) {
                await page.goto('/app/candidates?source=all&selected=12');
            }
            await expect(
                page.getByRole('button', { name: /Запланирован на/ }),
            ).toBeVisible();
            const cancel = page.getByRole('button', {
                name: 'Отменить напоминание',
            });
            expect(
                await cancel.evaluate(
                    (button) =>
                        button.getBoundingClientRect().width <=
                        button.parentElement!.getBoundingClientRect().width,
                ),
            ).toBe(true);
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
            await page.screenshot({
                path: info.outputPath('call-preview.png'),
                fullPage: true,
            });
            await page.goto('/app/notifications');
            await expect(
                page.getByRole('button', { name: 'Прочитать на странице' }),
            ).toHaveCount(0);
            fixture.advanceToReminderWindow();
            await page.reload();
            await expect(
                page.getByRole('button', { name: 'Все', exact: true }),
            ).toHaveCount(0);
            await page
                .getByRole('button', { name: 'Прочитать на странице' })
                .click();
            await expect(
                page.getByRole('button', { name: 'Прочитать на странице' }),
            ).toHaveCount(0);
            await page.goto('/app/candidates/12');
            await page
                .getByRole('button', { name: 'Отменить напоминание' })
                .click();
            await expect(
                page.getByRole('button', { name: 'Напомнить о перезвоне' }),
            ).toBeVisible();
            expect(
                fixture.requests.some(
                    (item) =>
                        item.path.endsWith('/call/') &&
                        item.method === 'PUT' &&
                        (item.body as { call_at: unknown }).call_at === null,
                ),
            ).toBe(true);
            expect(fixture.unexpected).toEqual([]);
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
        });

        test(`API 10.12 accounts and moderation / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            const fixture = await setup(page, 'admin');
            await page.goto('/admin/accounts');
            await expect(
                page.getByRole('button', {
                    name: 'Создать аккаунт',
                    exact: true,
                }),
            ).toBeVisible();
            await page
                .getByRole('link', { name: 'test_account', exact: true })
                .first()
                .click();
            await page.locator('#edit-username').fill('changed_account');
            await page.locator('#edit-telegram').fill('@crm_example');
            await page
                .getByRole('button', { name: 'Сохранить', exact: true })
                .click();
            await expect(page.locator('#edit-username')).toHaveValue(
                'changed_account',
            );
            expect(
                fixture.requests.find(
                    (item) =>
                        item.method === 'PATCH' &&
                        item.path.endsWith('/admin/users/2/'),
                )?.body,
            ).toEqual({
                username: 'changed_account',
                telegram: '@crm_example',
            });
            await page
                .locator('#edit-password')
                .fill('Example-New-Password-932!');
            await page
                .getByRole('button', { name: 'Изменить пароль', exact: true })
                .click();
            await expect(page.locator('#edit-password')).toHaveValue('');
            await page.screenshot({
                path: info.outputPath('account.png'),
                fullPage: true,
            });
            await page.goto('/admin/accounts/new');
            await page
                .getByLabel('Логин', { exact: true })
                .fill('created_account');
            await page.locator('#account-telegram').fill('@crm_create');
            await page
                .getByLabel('Пароль', { exact: true })
                .fill('Example-New-Password-932!');
            await page
                .getByRole('button', { name: 'Создать аккаунт', exact: true })
                .click();
            await expect(page.getByLabel('Логин', { exact: true })).toHaveValue(
                '',
            );
            expect(
                fixture.requests.find(
                    (r) =>
                        r.path.endsWith('/admin/users/') && r.method === 'POST',
                )?.body,
            ).toMatchObject({ telegram: '@crm_create' });
            await page.goto('/admin/resumes/12');
            await page
                .getByRole('button', { name: 'Отклонить', exact: true })
                .click();
            await expect(
                page.getByLabel('Комментарий к решению, необязательно'),
            ).toHaveCount(0);
            await page
                .getByRole('button', { name: 'Отклонить резюме', exact: true })
                .click();
            await expect(page).toHaveURL(/\/admin\/resumes\?/);
            expect(
                fixture.requests.some(
                    (item) =>
                        item.method === 'POST' && item.path.endsWith('/trash/'),
                ),
            ).toBe(true);
            expect(fixture.unexpected).toEqual([]);
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
        });
    }
}

test('staff cannot access accounts through menu or direct routes', async ({
    page,
}) => {
    const fixture = await setup(page, 'admin', false);
    await expect(
        page.getByRole('link', { name: 'Аккаунты', exact: true }),
    ).toHaveCount(0);
    const initial = fixture.requests.length;
    for (const path of [
        '/admin/accounts',
        '/admin/accounts/2',
        '/admin/accounts/new',
    ]) {
        await page.goto(path);
        await expect(
            page.getByText('Нет доступа', { exact: false }).first(),
        ).toBeVisible();
    }
    expect(
        fixture.requests
            .slice(initial)
            .filter((request) => request.path.includes('/admin/users/')),
    ).toEqual([]);
});

test('notifications recover after the last item on page two is read and after a stale URL', async ({
    page,
}) => {
    await setup(page, 'client');
    let count = 10;
    await page.route('**/api/v1/client/notifications/?*', async (route) => {
        const current =
            Number(new URL(route.request().url()).searchParams.get('page')) ||
            1;
        if (current > Math.ceil(count / 9))
            return route.fulfill({
                status: 404,
                json: { detail: 'Страница не найдена' },
            });
        const ids =
            current === 2 ? [12] : Array.from({ length: 9 }, (_, i) => i + 20);
        return route.fulfill({
            json: list(
                ids.map((id) => ({
                    resume_id: id,
                    full_name: 'Кандидат ' + id,
                    job_title: 'Менеджер',
                    call_at: stamp,
                })),
                9,
                count,
                current,
            ),
        });
    });
    await page.route(
        '**/client/resumes/12/call-reminder/read/',
        async (route) => {
            count = 9;
            await route.fulfill({
                json: { call_at: stamp, call_reminder_read: true },
            });
        },
    );
    await page.goto('/app/notifications?page=2');
    await page.getByRole('button', { name: 'Прочитать на странице' }).click();
    await expect(page).not.toHaveURL(/page=2/);
    await expect(
        page.getByText('Перезвон: Кандидат 20', { exact: true }).first(),
    ).toBeVisible();
    await page.goto('/app/notifications?page=100');
    await expect(page).not.toHaveURL(/page=100/);
    await expect(
        page.getByText('Перезвон: Кандидат 20', { exact: true }).first(),
    ).toBeVisible();
});

test('failed call read is explicit; retry works independently of a failed status', async ({
    page,
}) => {
    const fixture = await setup(page, 'client');
    let fail = true;
    await page.route('**/client/resumes/12/call/', async (route) => {
        if (fail)
            return route.fulfill({
                status: 500,
                json: { detail: 'Unavailable' },
            });
        return route.fallback();
    });
    await page.route('**/client/resumes/12/status/', (route) =>
        route.fulfill({ status: 500, json: { detail: 'Unavailable' } }),
    );
    await page.goto('/app/candidates/12');
    await expect(
        page.getByText('Не удалось загрузить напоминание'),
    ).toBeVisible();
    await expect(
        page.getByRole('button', { name: 'Напомнить о перезвоне' }),
    ).toHaveCount(0);
    fail = false;
    await page
        .getByRole('button', { name: 'Повторить загрузку напоминания' })
        .click();
    await page.getByRole('button', { name: 'Напомнить о перезвоне' }).click();
    await page.getByRole('button', { name: 'Поставить напоминание' }).click();
    await expect(
        page.getByRole('button', { name: /Запланирован на/ }),
    ).toBeVisible();
    expect(
        fixture.requests.some(
            (item) => item.method === 'PATCH' && item.path.endsWith('/status/'),
        ),
    ).toBe(false);
});

test('invalid account fields explain why creation did not run', async ({
    page,
}) => {
    const fixture = await setup(page, 'admin');
    await page.goto('/admin/accounts/new');
    await page.getByLabel('Логин', { exact: true }).fill('test user');
    await page
        .getByLabel('Пароль', { exact: true })
        .fill('Example-New-Password-932!');
    await page
        .getByRole('button', { name: 'Создать аккаунт', exact: true })
        .click();
    await expect(
        page
            .getByText(
                'Используйте буквы, цифры и символы @ . + - _ без пробелов',
            )
            .first(),
    ).toBeVisible();
    expect(
        fixture.requests.some(
            (item) =>
                item.method === 'POST' && item.path.endsWith('/admin/users/'),
        ),
    ).toBe(false);
});

test('queue recovers from a page removed by moderation', async ({ page }) => {
    await setup(page, 'admin');
    await page.route('**/api/v1/admin/resumes/?*', async (route) => {
        if (
            Number(new URL(route.request().url()).searchParams.get('page')) > 1
        ) {
            return route.fulfill({
                status: 404,
                json: { detail: 'Страница не найдена' },
            });
        }
        return route.fallback();
    });
    await page.goto('/admin/resumes?source=work&city=12&page=2');
    await expect(page).not.toHaveURL(/page=2/);
    await expect(page.getByText('Тестовый кандидат').first()).toBeVisible();
});

test('new calls beyond page one still trigger a notification during polling', async ({
    page,
}) => {
    await setup(page, 'client');
    await page.clock.install();
    let count = 9;
    await page.route('**/api/v1/client/notifications/?*', (route) =>
        route.fulfill({
            json: list(
                Array.from({ length: 9 }, (_, i) => ({
                    resume_id: i + 20,
                    full_name: 'Кандидат ' + i,
                    job_title: 'Менеджер',
                    call_at: stamp,
                })),
                9,
                count,
            ),
        }),
    );
    await page.goto('/app/subscriptions');
    await expect(page.getByText('Непрочитанных напоминаний: 9')).toBeVisible();
    await page.clock.fastForward(6_000);
    count = 10;
    await page.clock.fastForward(60_000);
    await expect(page.getByText('Непрочитанных напоминаний: 10')).toBeVisible();
});

for (const width of [390, 1440]) {
    test(`removed settings redirect and shell theme persists / ${width}`, async ({
        page,
    }, info) => {
        await page.setViewportSize({ width, height: 900 });
        const fixture = await setup(page, 'admin');
        for (const path of [
            '/admin/settings',
            '/admin/settings/appearance',
            '/admin/settings/telegram',
            '/admin/settings/support',
        ]) {
            await page.goto(path);
            await expect(page).toHaveURL(/admin\/resumes$/);
        }
        await expect(
            page.getByRole('heading', {
                name: 'Обработка резюме',
                exact: true,
            }),
        ).toBeVisible();
        const themeSwitch = page.getByRole('switch', {
            name: 'Тёмная тема',
            exact: true,
        });
        for (const theme of ['dark', 'light']) {
            if (width < 1024) {
                await page
                    .getByRole('button', { name: 'Меню', exact: true })
                    .click();
            }
            await expect(
                page.getByRole('link', { name: 'Настройки', exact: true }),
            ).toHaveCount(0);
            await expect(themeSwitch).toBeVisible();
            if (
                (await themeSwitch.getAttribute('aria-checked')) !==
                String(theme === 'dark')
            ) {
                await themeSwitch.click();
            }
            await expect(page.locator('html')).toHaveAttribute(
                'data-theme',
                theme,
            );
            await expect(page.locator('html')).not.toHaveAttribute(
                'data-theme-transition',
            );
            await page.screenshot({
                path: info.outputPath(`shell-${theme}.png`),
                fullPage: true,
            });
            await page.reload();
            await expect(page.locator('html')).toHaveAttribute(
                'data-theme',
                theme,
            );
        }
        expect(fixture.unexpected).toEqual([]);
    });
}

test('call failure expires after five seconds and does not replace the draft', async ({
    page,
}) => {
    await setup(page, 'client');
    await page.route('**/client/resumes/12/call/', (route) =>
        route.request().method() === 'PUT'
            ? route.fulfill({ status: 500, json: { detail: 'Unavailable' } })
            : route.fallback(),
    );
    await page.goto('/app/candidates/12');
    await page.getByRole('button', { name: 'Напомнить о перезвоне' }).click();
    await page.clock.install();
    await page.getByRole('button', { name: 'Поставить напоминание' }).click();
    await expect(
        page.getByText('Не удалось сохранить напоминание'),
    ).toBeVisible();
    await page.clock.fastForward(5_100);
    await expect(
        page.getByText('Не удалось сохранить напоминание'),
    ).toHaveCount(0);
    await expect(
        page.getByRole('button', { name: 'Поставить напоминание' }),
    ).toBeEnabled();
    await expect(
        page.getByRole('button', { name: /Запланирован на/ }),
    ).toHaveCount(0);
});

test('reject retries through trash and skip uses DELETE', async ({ page }) => {
    const fixture = await setup(page, 'admin');
    let attempts = 0;
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
        release = resolve;
    });
    await page.route('**/admin/resumes/12/trash/', async (route) => {
        attempts++;
        if (attempts === 1)
            return route.fulfill({
                status: 500,
                json: { detail: 'Unavailable' },
            });
        await gate;
        return route.fallback();
    });
    await page.goto('/admin/resumes/12');
    await page.getByRole('button', { name: 'Отклонить', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Отклонить резюме?' });
    const cancel = dialog.getByRole('button', { name: 'Вернуться к резюме' });
    const confirm = dialog.getByRole('button', {
        name: 'Отклонить резюме',
        exact: true,
    });
    expect(
        Math.abs(
            (await cancel.boundingBox())!.width -
                (await confirm.boundingBox())!.width,
        ),
    ).toBeLessThan(1);
    await confirm.click();
    await expect(page.getByText('Не удалось отклонить резюме')).toBeVisible();
    await dialog
        .getByRole('button', { name: 'Повторить', exact: true })
        .click();
    await expect(cancel).toBeDisabled();
    await expect(dialog.locator('button[aria-busy="true"]')).toHaveCount(1);
    release();
    await expect(dialog).toHaveCount(0);
    await page.goto('/admin/resumes/12');
    await page.getByRole('button', { name: 'Удалить', exact: true }).click();
    await page.getByRole('button', { name: 'Удалить навсегда' }).click();
    await expect(page).toHaveURL(/admin\/resumes\?/);
    expect(
        fixture.requests.some(
            (item) =>
                item.method === 'DELETE' &&
                item.path.endsWith('/admin/resumes/12/'),
        ),
    ).toBe(true);
});

test('late new-count ACK does not change the route selected while waiting', async ({
    page,
}) => {
    await setup(page, 'client');
    await page.route('**/new-counts/', (route) =>
        route.fulfill({
            json: {
                as_of: stamp,
                sources: [
                    {
                        source: 'work_ua',
                        new_count: 2,
                        cities: [],
                    },
                ],
            },
        }),
    );
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
        release = resolve;
    });
    let ackStarted = false;
    await page.route('**/new-counts/ack/', async (route) => {
        ackStarted = true;
        await gate;
        await route.fulfill({
            json: { source: 'work_ua', seen_through_at: stamp },
        });
    });
    await page.goto('/app/notifications');
    await page.getByRole('button', { name: 'Посмотреть', exact: true }).click();
    await expect.poll(() => ackStarted).toBe(true);
    await page.getByRole('link', { name: 'Мои подписки', exact: true }).click();
    await expect(page).toHaveURL(/app\/subscriptions/);
    const response = page.waitForResponse((r) =>
        r.url().includes('/new-counts/ack/'),
    );
    release();
    await response;
    await expect(page).toHaveURL(/app\/subscriptions/);
});

test('refresh enforces revoked superuser access immediately after own staff change', async ({
    page,
}) => {
    await setup(page, 'admin');
    let staff = true;
    await page.route('**/users/me/', (route) =>
        route.fulfill({
            json: {
                id: 1,
                username: 'test_user',
                is_active: true,
                is_staff: staff,
                is_superuser: staff,
                groups: [],
                user_permissions: [],
                active_subscriptions: [],
            },
        }),
    );
    await page.route('**/admin/users/1/', (route) => {
        if (route.request().method() === 'PATCH') {
            expect(route.request().postDataJSON()).toEqual({ is_staff: false });
            staff = false;
            return route.fulfill({
                json: {
                    id: 1,
                    username: 'test_user',
                    telegram: '',
                    is_staff: false,
                    date_joined: stamp,
                    last_login: null,
                },
            });
        }
        return route.fulfill({
            json: {
                id: 1,
                username: 'test_user',
                telegram: '',
                is_staff: true,
                active_subscriptions: [],
            },
        });
    });
    await page.goto('/admin/accounts/1');
    await page.locator('#edit-role').click();
    await page
        .getByRole('option', { name: 'Пользователь', exact: true })
        .click();
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
    await expect(
        page.getByRole('button', { name: 'Изменить пароль', exact: true }),
    ).toHaveCount(0);
    await expect(
        page.getByText('Нет доступа', { exact: false }).first(),
    ).toBeVisible();
    await expect(page.locator('#edit-role')).toHaveCount(0);
    await expect(
        page.getByRole('button', { name: 'Сохранить', exact: true }),
    ).toHaveCount(0);
});

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`unified notifications / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (theme) => localStorage.setItem('crm-theme', theme),
                theme,
            );
            await setup(page, 'client');
            let newCount = 2;
            let callRead = false;
            const endsAt = new Date(Date.now() + 3 * 86_400_000).toISOString();
            await page.route('**/users/me/', (route) =>
                route.fulfill({
                    json: {
                        id: 1,
                        username: 'test_user',
                        is_active: true,
                        is_staff: false,
                        is_superuser: false,
                        groups: [],
                        user_permissions: [],
                        active_subscriptions: [
                            {
                                id: 1,
                                source: 'work_ua',
                                starts_at: stamp,
                                ends_at: endsAt,
                                created_at: stamp,
                            },
                        ],
                    },
                }),
            );
            await page.route('**/new-counts/', (route) =>
                route.fulfill({
                    json: {
                        as_of: stamp,
                        sources: [
                            {
                                source: 'work_ua',
                                new_count: newCount,
                                cities: [],
                            },
                        ],
                    },
                }),
            );
            await page.route('**/new-counts/ack/', async (route) => {
                expect(route.request().postDataJSON()).toEqual({
                    source: 'work_ua',
                    as_of: stamp,
                });
                newCount = 0;
                await route.fulfill({
                    json: { source: 'work_ua', seen_through_at: stamp },
                });
            });
            await page.route('**/client/notifications/?*', (route) =>
                route.fulfill({
                    json: list(
                        callRead
                            ? []
                            : [
                                  {
                                      resume_id: 12,
                                      full_name: 'Олена',
                                      job_title: 'Менеджер',
                                      call_at: stamp,
                                  },
                              ],
                    ),
                }),
            );
            await page.route('**/call-reminder/read/', async (route) => {
                callRead = true;
                await route.fulfill({
                    json: { call_at: stamp, call_reminder_read: true },
                });
            });
            await page.goto('/app/notifications');
            const feed = page.locator('[data-notifications-feed]');
            await expect(
                feed.getByText('Новые кандидаты: 2', { exact: true }),
            ).toBeVisible();
            await expect(
                feed.getByText('Подписка скоро закончится', { exact: true }),
            ).toBeVisible();
            await expect(
                feed.getByText('Перезвон: Олена', { exact: true }),
            ).toBeVisible();
            await expect(
                page.getByRole('heading', { name: 'Напоминания о звонках' }),
            ).toHaveCount(0);
            await expect(
                page.getByRole('heading', { name: 'Запланированные звонки' }),
            ).toHaveCount(0);
            await page.screenshot({
                path: info.outputPath('unified-notifications.png'),
                fullPage: true,
            });
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
            await page
                .getByRole('button', { name: 'Прочитать на странице' })
                .click();
            await expect(
                feed.getByText('Новые кандидаты: 2', { exact: true }),
            ).toHaveCount(0);
            await expect(
                feed.getByText('Перезвон: Олена', { exact: true }),
            ).toHaveCount(0);
            await expect(
                feed.getByText('Подписка скоро закончится', { exact: true }),
            ).toBeVisible();
            await expect(
                page.getByRole('button', { name: 'Прочитать на странице' }),
            ).toHaveCount(0);
        });
    }
}

test('new candidates stay visible when the call endpoint fails', async ({
    page,
}) => {
    await setup(page, 'client');
    await page.route('**/new-counts/', (route) =>
        route.fulfill({
            json: {
                as_of: stamp,
                sources: [
                    {
                        source: 'work_ua',
                        new_count: 2,
                        cities: [],
                    },
                ],
            },
        }),
    );
    await page.route('**/client/notifications/?*', (route) =>
        route.fulfill({ status: 503, json: { detail: 'Unavailable' } }),
    );
    await page.goto('/app/notifications');
    await expect(
        page
            .locator('[data-notifications-feed]')
            .getByText('Новые кандидаты: 2', { exact: true }),
    ).toBeVisible();
    await expect(
        page.getByText('Не удалось загрузить часть уведомлений.'),
    ).toBeVisible();
    await expect(
        page.getByRole('button', { name: 'Повторить загрузку' }),
    ).toBeVisible();
});

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(
            'carousel reuses prefetched pages / ' + theme + ' / ' + width,
            async ({ page }, info) => {
                await page.setViewportSize({ width, height: 1000 });
                await page.addInitScript(
                    (value) => localStorage.setItem('crm-theme', value),
                    theme,
                );
                await setup(page, 'client');
                await page.goto('/app/subscriptions');
                await expect(
                    page.getByRole('heading', {
                        name: 'Мои подписки',
                        exact: true,
                    }),
                ).toBeVisible();
                const pageRequests: number[] = [];
                const warmed = new Set<string>();
                const makeResume = (id: number) => ({
                    ...resumeExample,
                    id,
                    full_name: 'Кандидат ' + id,
                    duplicates: {
                        external_id: [],
                        same_source_phone: [],
                        other_source_phone: [],
                    },
                    visible_at: stamp,
                    note: {
                        status_changed_at: null,
                        comment: 'Заметка ' + id,
                        status: 'no_answer',
                        call_at: null,
                        call_reminder_read: false,
                    },
                });
                await page.route('**/client/resumes/**', async (route) => {
                    const url = new URL(route.request().url());
                    if (apiPath(url) === '/api/v1/client/resumes/') {
                        if (
                            url.searchParams.has('status') ||
                            url.searchParams.get('page_size') === '1'
                        ) {
                            return route.fallback();
                        }
                        const current = Number(
                            url.searchParams.get('page') || 1,
                        );
                        pageRequests.push(current);
                        await new Promise((resolve) =>
                            setTimeout(resolve, 250),
                        );
                        return route.fulfill({
                            json: list(
                                (current === 1
                                    ? [101, 102, 103, 104, 105]
                                    : [106, 107]
                                ).map(makeResume),
                                5,
                                7,
                                current,
                            ),
                        });
                    }
                    const match = apiPath(url).match(
                        /resumes\/(10[1-7])\/(status\/|note\/|call\/)?$/,
                    );
                    if (!match) return route.fallback();
                    const id = Number(match[1]);
                    const part = match[2] || '';
                    await new Promise((resolve) => setTimeout(resolve, 250));
                    function response() {
                        switch (part) {
                            case 'status/':
                                return { status: 'no_answer' };
                            case 'note/':
                                return { comment: 'Заметка ' + id };
                            case 'call/':
                                return {
                                    call_at: null,
                                    call_reminder_read: false,
                                };
                            default:
                                return makeResume(id);
                        }
                    }
                    const body = response();
                    await route.fulfill({ json: body });
                    warmed.add(id + ':' + part);
                });
                await page.goto('/app/candidates?view=carousel&selected=101');
                await expect(
                    page.getByRole('heading', {
                        name: 'Кандидат 101',
                        exact: true,
                    }),
                ).toBeVisible();
                const timings: number[] = [];
                for (const id of [102, 103, 104, 105, 106, 107]) {
                    await expect
                        .poll(() =>
                            ['status/', 'note/', 'call/'].every((part) =>
                                warmed.has(id + ':' + part),
                            ),
                        )
                        .toBe(true);
                    const started = Date.now();
                    await page
                        .getByRole('button', { name: 'Следующий', exact: true })
                        .click();
                    await expect(
                        page.getByRole('heading', {
                            name: 'Кандидат ' + id,
                            exact: true,
                        }),
                    ).toBeVisible({ timeout: 1000 });
                    await expect(
                        page.getByRole('button', {
                            name: 'Следующий',
                            exact: true,
                        }),
                    ).toBeEnabled({ timeout: 1000 });
                    timings.push(Date.now() - started);
                }
                expect(pageRequests).toEqual([1, 2]);
                await page
                    .getByRole('button', { name: 'Предыдущий', exact: true })
                    .click();
                await expect(
                    page.getByRole('heading', {
                        name: 'Кандидат 106',
                        exact: true,
                    }),
                ).toBeVisible({ timeout: 1000 });
                await page
                    .getByRole('button', { name: 'Предыдущий', exact: true })
                    .click();
                await expect(
                    page.getByRole('heading', {
                        name: 'Кандидат 105',
                        exact: true,
                    }),
                ).toBeVisible({ timeout: 1000 });
                expect(pageRequests).toEqual([1, 2]);
                expect(
                    await page.evaluate(
                        () =>
                            document.documentElement.scrollWidth <= innerWidth,
                    ),
                ).toBe(true);
                await info.attach('transition-times-ms', {
                    body: JSON.stringify(timings),
                    contentType: 'application/json',
                });
                await page.screenshot({
                    path: info.outputPath('carousel.png'),
                    fullPage: true,
                });
            },
        );
    }
}

test('carousel refreshes a changed status filter and retries a failed page immediately', async ({
    page,
}) => {
    await setup(page, 'client');
    await page.goto('/app/subscriptions');
    await expect(
        page.getByRole('heading', { name: 'Мои подписки', exact: true }),
    ).toBeVisible();
    let changed = false;
    let fail = false;
    let requests = 0;
    const resume = (id: number) => ({
        ...resumeExample,
        id,
        full_name: 'Кандидат ' + id,
        duplicates: {
            external_id: [],
            same_source_phone: [],
            other_source_phone: [],
        },
        visible_at: stamp,
        note: {
            status_changed_at: null,
            comment: '',
            status: 'no_answer',
            call_at: null,
            call_reminder_read: false,
        },
    });
    await page.route('**/client/resumes/**', async (route) => {
        const url = new URL(route.request().url());
        const path = apiPath(url);
        if (path === '/api/v1/client/resumes/') {
            if (url.searchParams.get('page_size') === '1')
                return route.fallback();
            requests++;
            if (fail) {
                fail = false;
                return route.fulfill({
                    status: 503,
                    json: { detail: 'Try again' },
                });
            }
            return route.fulfill({
                json: list((changed ? [13] : [12, 13]).map(resume), 5),
            });
        }
        if (path === '/api/v1/client/resumes/12/status/') {
            if (route.request().method() === 'PATCH') {
                changed = true;
                fail = true;
            }
            return route.fulfill({
                json: { status: changed ? 'new' : 'no_answer' },
            });
        }
        if (path === '/api/v1/client/resumes/13/status/')
            return route.fulfill({ json: { status: 'no_answer' } });
        if (path === '/api/v1/client/resumes/13/note/')
            return route.fulfill({ json: { comment: '' } });
        if (path === '/api/v1/client/resumes/13/call/')
            return route.fulfill({
                json: { call_at: null, call_reminder_read: false },
            });
        if (path === '/api/v1/client/resumes/13/')
            return route.fulfill({ json: resume(13) });
        return route.fallback();
    });
    await page.goto(
        '/app/candidates?view=carousel&selected=12&status=no_answer',
    );
    await expect(page.locator('#candidate-status-12')).toBeEnabled();
    await page.locator('#candidate-status-12').click();
    await page.getByRole('option', { name: 'Новый', exact: true }).click();
    await page
        .getByRole('button', { name: 'Сохранить и продолжить', exact: true })
        .click();
    await expect(
        page.getByRole('button', { name: 'Повторить загрузку', exact: true }),
    ).toBeVisible();
    await page
        .getByRole('button', { name: 'Повторить загрузку', exact: true })
        .click();
    await expect(
        page.getByRole('heading', { name: 'Кандидат 13', exact: true }),
    ).toBeVisible();
    expect(requests).toBe(3);
});

test('a slow reminder does not block the next carousel card', async ({
    page,
}) => {
    await setup(page, 'client');
    const next = {
        ...resumeExample,
        id: 13,
        full_name: 'Следующий кандидат',
        duplicates: {
            external_id: [],
            same_source_phone: [],
            other_source_phone: [],
        },
        visible_at: stamp,
        note: {
            status_changed_at: null,
            status: 'new',
            call_at: null,
            call_reminder_read: false,
            comment: null,
        },
    };
    let release!: () => void;
    const callGate = new Promise<void>((resolve) => {
        release = resolve;
    });
    let requested = false;
    await page.route('**/client/resumes/**', async (route) => {
        const path = apiPath(route.request().url());
        if (path === '/api/v1/client/resumes/')
            return route.fulfill({
                json: list(
                    [{ ...next, id: 12, full_name: 'Первый кандидат' }, next],
                    5,
                ),
            });
        if (path === '/api/v1/client/resumes/13/')
            return route.fulfill({ json: next });
        if (path === '/api/v1/client/resumes/13/status/')
            return route.fulfill({ json: { status: 'no_answer' } });
        if (path === '/api/v1/client/resumes/13/note/')
            return route.fulfill({ json: { comment: '' } });
        if (path === '/api/v1/client/resumes/13/call/') {
            requested = true;
            await callGate;
            return route.fulfill({
                json: { call_at: null, call_reminder_read: false },
            });
        }
        return route.fallback();
    });
    await page.goto('/app/candidates?view=carousel&selected=12');
    await expect.poll(() => requested).toBe(true);
    await page.getByRole('button', { name: 'Следующий', exact: true }).click();
    await expect(
        page.getByRole('heading', { name: 'Следующий кандидат', exact: true }),
    ).toBeVisible({ timeout: 1000 });
    await expect(
        page.getByRole('button', {
            name: 'Напомнить о перезвоне',
            exact: true,
        }),
    ).toHaveAttribute('aria-busy', 'true');
    release();
    await expect(
        page.getByRole('button', {
            name: 'Напомнить о перезвоне',
            exact: true,
        }),
    ).toBeEnabled();
});

for (const theme of ['light', 'dark']) {
    for (const width of [320, 390, 1440]) {
        test(
            'Single-step link import / ' + theme + ' / ' + width,
            async ({ page }, info) => {
                await page.setViewportSize({ width, height: 1000 });
                await page.addInitScript(
                    (value) => localStorage.setItem('crm-theme', value),
                    theme,
                );
                const fixture = await setup(page, 'admin');
                const payloads: unknown[] = [];
                let release!: () => void;
                const gate = new Promise<void>((resolve) => {
                    release = resolve;
                });
                await page.route(
                    '**/api/v1/admin/resumes/import/',
                    async (route) => {
                        payloads.push(route.request().postDataJSON());
                        await gate;
                        await route.fulfill({
                            status: 201,
                            json: {
                                ...resumeExample,
                                id: 9001,
                                accepted_at: stamp,
                                full_name: 'Тестовый импорт',
                                phone: '+380671234567',
                            },
                        });
                    },
                );
                await page.goto('/admin/resumes/import');
                const url = page.getByLabel('Прямая ссылка на резюме');
                const phone = page.getByLabel('Телефон кандидата');
                const submit = page.getByRole('button', {
                    name: 'Продолжить',
                    exact: true,
                });
                await expect(phone).toBeVisible();
                await expect(
                    page.getByText(/Шаг [123]|Ссылка на резюме проверена/),
                ).toHaveCount(0);
                await url.fill('https://www.work.ua/resumes/1234567/');
                await expect(submit).toBeDisabled();
                await phone.fill('+380671234567');
                await url.fill('https://www.work.ua/jobs/1234567/');
                await submit.click();
                await expect(url).toHaveAttribute('aria-invalid', 'true');
                expect(payloads).toHaveLength(0);
                const isRobota = theme === 'dark';
                const link = isRobota
                    ? 'https://robota.ua/candidates/1234567'
                    : 'https://www.work.ua/resumes/1234567/';
                await url.fill(link);
                await phone.fill('+123');
                await submit.click();
                await expect(phone).toHaveAttribute('aria-invalid', 'true');
                expect(payloads).toHaveLength(0);
                await page.locator('#import-search-city').click();
                await page
                    .getByRole('option', { name: isRobota ? 'Львів' : 'Київ' })
                    .click();
                await phone.fill('+380671234567');
                await submit.click();
                await expect(submit).toHaveAttribute('aria-busy', 'true');
                await expect(submit).toBeDisabled();
                await expect(url).toBeDisabled();
                await expect(phone).toBeDisabled();
                await expect(
                    page.getByText('Резюме добавлено', { exact: true }),
                ).toHaveCount(0);
                // Submitting the form again must not duplicate a pending import.
                await page
                    .locator('form[data-import]')
                    .evaluate((form: HTMLFormElement) => form.requestSubmit());
                expect(payloads).toEqual([
                    {
                        source: isRobota ? 'robota_ua' : 'work_ua',
                        search_city_id: isRobota ? 13 : 12,
                        external_id: '1234567',
                        phone: '+380671234567',
                    },
                ]);
                await page.screenshot({
                    path: info.outputPath('pending.png'),
                    fullPage: true,
                });
                release();
                await expect(
                    page.getByText('Резюме добавлено', { exact: true }),
                ).toBeVisible();
                await expect(url).toHaveValue('');
                await expect(phone).toHaveValue('');
                await expect(submit).not.toHaveAttribute('aria-busy', 'true');
                expect(payloads).toHaveLength(1);
                expect(fixture.unexpected).toEqual([]);
                expect(
                    await page.evaluate(
                        () =>
                            document.documentElement.scrollWidth >
                            innerWidth + 1,
                    ),
                ).toBe(false);
                await page.screenshot({
                    path: info.outputPath('success.png'),
                    fullPage: true,
                });
            },
        );
    }
}

test('Single-step link import preserves input after server errors and allows retry', async ({
    page,
}) => {
    await setup(page, 'admin');
    const outcomes = [400, 409, 502, 201];
    let attempts = 0;
    await page.route('**/api/v1/admin/resumes/import/', async (route) => {
        const status = outcomes[attempts++];
        const errors: Record<number, unknown> = {
            400: { phone: ['Проверьте номер телефона.'] },
            409: { detail: 'Резюме уже есть в базе.' },
            502: { detail: 'Источник временно недоступен.' },
        };
        await route.fulfill({
            status,
            json:
                status === 201
                    ? { ...resumeExample, id: 9001, accepted_at: stamp }
                    : errors[status],
        });
    });
    await page.goto('/admin/resumes/import');
    const url = page.getByLabel('Прямая ссылка на резюме');
    const phone = page.getByLabel('Телефон кандидата');
    const submit = page.getByRole('button', {
        name: 'Продолжить',
        exact: true,
    });
    const link = 'https://www.work.ua/resumes/1234567/';
    await url.fill(link);
    await phone.fill('+380671234567');
    await page.locator('#import-search-city').click();
    await page.getByRole('option', { name: 'Київ' }).click();
    for (let attempt = 1; attempt <= 3; attempt++) {
        await submit.click();
        await expect(
            page.getByText('Не удалось добавить резюме', { exact: true }),
        ).toHaveCount(attempt);
        await expect(url).toHaveValue(link);
        expect((await phone.inputValue()).replace(/[^+0-9]/g, '')).toBe(
            '+380671234567',
        );
        await expect(submit).toBeEnabled();
        await expect(
            page.getByText('Резюме добавлено', { exact: true }),
        ).toHaveCount(0);
        if (attempt === 1)
            await expect(phone).toHaveAttribute('aria-invalid', 'true');
    }
    await submit.click();
    await expect(
        page.getByText('Резюме добавлено', { exact: true }),
    ).toBeVisible();
    await expect(url).toHaveValue('');
    expect(attempts).toBe(4);
});

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(
            'Statistics calendar toast / ' + theme + ' / ' + width,
            async ({ page }, info) => {
                await page.setViewportSize({ width, height: 1000 });
                await page.addInitScript(
                    (value) => localStorage.setItem('crm-theme', value),
                    theme,
                );
                const fixture = await setup(page, 'admin');
                await page.clock.install({
                    time: new Date('2026-12-10T12:00:00Z'),
                });
                const requests: string[] = [];
                let release!: () => void;
                const gate = new Promise<void>((resolve) => {
                    release = resolve;
                });
                let delay = false;
                await page.route(
                    '**/api/v1/admin/resumes/statistics/**',
                    async (route) => {
                        const url = new URL(route.request().url());
                        requests.push(url.search);
                        if (delay) await gate;
                        await route.fulfill({
                            json: {
                                ...stats,
                                source: url.searchParams.get('source'),
                                start_at: url.searchParams.get('start_at'),
                                end_at: url.searchParams.get('end_at'),
                            },
                        });
                    },
                );
                await page.goto('/admin/statistics?source=work&period=7');
                const section = page.locator('[data-statistics]');
                await expect(
                    section.getByRole('heading', {
                        name: 'Повторные резюме',
                        exact: true,
                    }),
                ).toBeVisible();
                await expect(section).not.toHaveAttribute('aria-busy', 'true');
                await expect(
                    page.getByText('Обновление…', { exact: true }),
                ).toHaveCount(0);
                await page
                    .getByRole('button', { name: 'Выбрать дату', exact: true })
                    .click();
                const calendar = page.getByRole('dialog', {
                    name: 'Выбор периода',
                });
                await calendar
                    .getByRole('gridcell', { name: /^1 декабря 2026/ })
                    .click();
                const initialCount = requests.length;
                await calendar
                    .getByRole('button', {
                        name: 'Применить период',
                        exact: true,
                    })
                    .click();
                const toast = page
                    .getByRole('alert')
                    .filter({ hasText: 'Выберите начало и конец периода' });
                await expect(toast).toBeVisible();
                await expect(
                    calendar.getByText('Выберите начало и конец периода'),
                ).toHaveCount(0);
                await expect(calendar).toBeVisible();
                expect(requests.length).toBe(initialCount);
                await page.screenshot({
                    path: info.outputPath('calendar-error-toast.png'),
                    fullPage: true,
                });
                await page.clock.fastForward(5100);
                await expect(toast).toHaveCount(0);
                await calendar
                    .getByRole('gridcell', { name: /^3 декабря 2026/ })
                    .click();
                delay = true;
                await calendar
                    .getByRole('button', {
                        name: 'Применить период',
                        exact: true,
                    })
                    .click();
                await expect(calendar).toHaveCount(0);
                await expect(
                    page.getByLabel('Загрузка статистики', { exact: true }),
                ).toBeVisible();
                await expect(
                    page.getByText('Обновление…', { exact: true }),
                ).toHaveCount(0);
                await expect(
                    page.getByRole('button', {
                        name: '01.12.2026 — 03.12.2026',
                        exact: true,
                    }),
                ).toHaveAttribute('aria-pressed', 'true');
                release();
                await expect(
                    page.getByLabel('Загрузка статистики', { exact: true }),
                ).toHaveCount(0);
                expect(
                    new URLSearchParams(requests.at(-1)).get('start_at'),
                ).toBe('2026-11-30T22:00:00.000Z');
                expect(new URLSearchParams(requests.at(-1)).get('end_at')).toBe(
                    '2026-12-03T22:00:00.000Z',
                );
                expect(
                    await page.evaluate(
                        () =>
                            document.documentElement.scrollWidth >
                            innerWidth + 1,
                    ),
                ).toBe(false);
                expect(fixture.unexpected).toEqual([]);
            },
        );
    }
}

for (const theme of ['light', 'dark']) {
    test(`Regions empty directory / ${theme}`, async ({ page }, info) => {
        await page.addInitScript(
            (theme) => localStorage.setItem('crm-theme', theme),
            theme,
        );
        await setup(page, 'admin');
        await page.route('**/api/v1/admin/cities/**', (route) => {
            const source = new URL(route.request().url()).searchParams.get(
                'source',
            )!;
            return route.fulfill({ json: { [source]: list([], 100) } });
        });
        await page.goto('/admin/regions');
        await expect(page.getByText('Города ещё не добавлены')).toBeVisible();
        await expect(page.getByRole('table')).toHaveCount(0);
        const source = page.getByRole('button', {
            name: 'Robota.ua',
            exact: true,
        });
        for (const width of [1440, 1024, 768, 390, 384, 360, 320]) {
            await page.setViewportSize({ width, height: 900 });
            await expect(
                page.getByLabel('Город', { exact: true }),
            ).toBeVisible();
            expect(
                await page.evaluate(() => document.documentElement.scrollWidth),
            ).toBeLessThanOrEqual(width);
            await page.screenshot({
                path: info.outputPath(`empty-${width}.png`),
                animations: 'disabled',
            });
            await expect(source).toHaveCSS('height', '40px');
        }
        await page.setViewportSize({ width: 384, height: 900 });
        await page.locator('#region-visibility').click();
        await page.getByRole('option', { name: 'Выключенные' }).click();
        await expect(source).toHaveCSS('height', '40px');
        await page.getByRole('button', { name: 'Добавить город' }).click();
        await expect(
            page.getByRole('dialog', { name: 'Добавить город' }),
        ).toBeVisible();
    });

    for (const width of [390, 1440]) {
        test(`December feedback unified regions and independent source patches / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            await page.setViewportSize({ width, height: 900 });
            await page.addInitScript(
                (theme) => localStorage.setItem('crm-theme', theme),
                theme,
            );
            await setup(page, 'admin');
            const cityExample = Object.values(
                spec.paths['/api/v1/admin/cities/{id}/'].get.responses['200']
                    .content['application/json'].examples,
            )[0].value;
            const city = {
                ...cityExample,
                id: 1,
                name: 'Київ',
                work_ua_id: 'kyiv',
                robota_ua_id: '1',
                work_ua_age_from: 18,
                work_ua_age_to: 60,
                robota_ua_age_from: 21,
                robota_ua_age_to: 55,
                work_ua_remote: false,
                robota_ua_remote: false,
                work_ua_enabled: true,
                robota_ua_enabled: false,
            };
            const workOnly = {
                ...city,
                id: 2,
                name: 'Львів',
                robota_ua_id: '',
            };
            let fail = true;
            const patches: unknown[] = [];
            const visibilityWrites: unknown[] = [];
            let failHide = true;
            await page.route('**/api/v1/admin/cities/**', async (route) => {
                if (route.request().method() === 'PATCH') {
                    const patch = route.request().postDataJSON();
                    if ('is_hidden' in patch) {
                        expect(apiPath(route.request().url())).toBe(
                            '/api/v1/admin/cities/1/',
                        );
                        visibilityWrites.push(patch);
                        if (failHide) {
                            failHide = false;
                            return route.fulfill({
                                status: 503,
                                json: { detail: 'Ошибка' },
                            });
                        }
                        Object.assign(city, patch);
                        return route.fulfill({ json: city });
                    }
                    patches.push(patch);
                    if (fail) {
                        fail = false;
                        city.robota_ua_age_from = 22;
                        return route.fulfill({
                            status: 500,
                            json: { detail: 'Попробуйте ещё раз' },
                        });
                    }
                    Object.assign(city, patch);
                    return route.fulfill({ json: city });
                }
                const q = new URL(route.request().url()).searchParams;
                const site = q.get('source')!;
                const current = Number(q.get(site + '_page'));
                const hidden = q.get('is_hidden') === 'true';
                const rows = [city, workOnly].filter(
                    (item) => item.is_hidden === hidden,
                );
                const row = rows[current - 1];
                if (!row) {
                    return route.fulfill({ json: [{ [site]: list([], 1) }] });
                }
                const item = {
                    id: row.id,
                    name: row.name,
                    is_hidden: row.is_hidden,
                    source_id: row[site + '_id'],
                    enabled: row[site + '_enabled'],
                    remote: row[site + '_remote'],
                    age_from: row[site + '_age_from'],
                    age_to: row[site + '_age_to'],
                    processed_at: null,
                    pending_resumes_count: 3,
                };
                return route.fulfill({
                    json: [{ [site]: list([item], 1, rows.length, current) }],
                });
            });
            await page.goto('/admin/cities');
            await expect(page).toHaveURL(/admin\/regions$/);
            await expect(
                page.getByRole('heading', { name: 'Регионы', exact: true }),
            ).toBeVisible();
            await page
                .getByRole('button', { name: 'Добавить город', exact: true })
                .click();
            await expect(
                page.getByRole('dialog', {
                    name: 'Добавить город',
                    exact: true,
                }),
            ).toBeVisible();
            await page
                .getByRole('button', { name: 'Отмена', exact: true })
                .click();
            const heading = page.getByRole('heading', {
                name: 'Регионы',
                exact: true,
            });
            await expect(heading).toHaveCSS(
                'font-size',
                width < 1024 ? '24px' : '36px',
            );
            await expect(heading).toHaveCSS(
                'line-height',
                width < 1024 ? '36px' : '52px',
            );
            await expect(
                page.getByRole('link', { name: 'Автовыгрузка', exact: true }),
            ).toHaveCount(0);
            await expect(
                page.getByRole('switch', { name: 'Київ Work.ua', exact: true }),
            ).toBeChecked();
            const regions = page.getByRole('table', {
                name: 'Настройки регионов',
            });
            const firstCity = regions
                .getByRole('row')
                .filter({ hasText: 'Київ' });
            const cells = firstCity.getByRole('cell');
            await expect(
                cells.nth(1).getByRole('checkbox'),
            ).toHaveAccessibleName('Київ Work.ua Удалённая работа');
            await expect(cells.nth(2).getByRole('switch')).toBeChecked();
            if (width >= 768) {
                await expect(regions.getByRole('columnheader')).toHaveText([
                    'Город',
                    'Возраст, лет',
                    'Формат работы',
                    'Автовыгрузка',
                ]);
            } else {
                await expect(
                    firstCity.getByText('Формат работы'),
                ).toBeVisible();
            }
            await page.screenshot({
                path: info.outputPath('regions.png'),
                fullPage: true,
            });
            const hide = page.getByRole('button', {
                name: 'Скрыть Київ для обоих источников',
            });
            await hide.click();
            await expect(
                page.getByText('Не удалось скрыть город'),
            ).toBeVisible();
            await expect(firstCity.getByRole('switch')).toBeChecked();
            await hide.click();
            await expect(firstCity).toHaveCount(0);
            await page.reload();
            await expect(regions.getByText('Львів')).toBeVisible();
            await expect(firstCity).toHaveCount(0);
            await page.locator('#region-visibility').click();
            await page
                .getByRole('option', { name: 'Скрытые', exact: true })
                .click();
            await expect(firstCity.getByRole('switch')).toBeChecked();
            await page
                .getByRole('button', { name: 'Robota.ua', exact: true })
                .click();
            await expect(firstCity.getByRole('switch')).not.toBeChecked();
            await page
                .getByRole('button', {
                    name: 'Вернуть Київ для обоих источников',
                })
                .click();
            await expect(firstCity).toHaveCount(0);
            await expect(
                page.getByText('Нет городов в выбранной группе'),
            ).toBeVisible();
            await page
                .getByRole('button', { name: 'Показать все города' })
                .click();
            await expect(firstCity).toBeVisible();
            const search = page.getByLabel('Город', { exact: true });
            await search.fill('Нет такого города');
            await expect(page.getByText('Город не найден')).toBeVisible();
            await expect(page.getByText('Города ещё не добавлены')).toHaveCount(
                0,
            );
            await search.clear();
            await page
                .getByRole('button', { name: 'Work.ua', exact: true })
                .click();
            await page.reload();
            await expect(firstCity.getByRole('switch')).toBeChecked();
            expect(visibilityWrites).toEqual([
                { is_hidden: true },
                { is_hidden: true },
                { is_hidden: false },
            ]);
            expect(patches).toEqual([]);
            await page.goto('/admin/settings/autoload?source=robotaua');
            await expect(page).toHaveURL(/admin\/regions\?source=robotaua$/);
            await expect(page.getByText('Львів', { exact: true })).toHaveCount(
                0,
            );
            await page.locator('#region-visibility').click();
            await page
                .getByRole('option', { name: 'Все города', exact: true })
                .click();
            await expect(
                page.getByRole('button', { name: 'Robota.ua', exact: true }),
            ).toHaveAttribute('aria-pressed', 'true');
            await expect(
                page.getByText('Львів', { exact: true }),
            ).toBeVisible();
            await expect(
                page.getByRole('switch', {
                    name: 'Львів Robota.ua',
                    exact: true,
                }),
            ).toBeEnabled();
            await expect(
                page.getByRole('textbox', {
                    name: 'Львів Robota.ua До, лет',
                    exact: true,
                }),
            ).toHaveValue('55');
            await page
                .getByRole('button', { name: 'Work.ua', exact: true })
                .click();
            await expect(
                page.getByText('Львів', { exact: true }),
            ).toBeVisible();
            await page
                .getByRole('textbox', {
                    name: 'Київ Work.ua От, лет',
                    exact: true,
                })
                .fill('19');
            await page
                .getByRole('button', { name: 'Robota.ua', exact: true })
                .click();
            const robotAge = page.getByRole('textbox', {
                name: 'Київ Robota.ua От, лет',
                exact: true,
            });
            await expect(robotAge).toHaveValue('21');
            await page
                .getByRole('button', { name: 'Work.ua', exact: true })
                .click();
            const workAge = page.getByRole('textbox', {
                name: 'Київ Work.ua От, лет',
                exact: true,
            });
            await expect(workAge).toHaveValue('19');
            await page
                .getByRole('button', {
                    name: 'Сохранить настройки',
                    exact: true,
                })
                .click();
            await expect(workAge).toBeEnabled();
            await expect(workAge).toHaveValue('19');
            await expect(
                page.getByRole('group', { name: 'Несохранённые настройки' }),
            ).toBeVisible();
            await page
                .getByRole('button', {
                    name: 'Сохранить настройки',
                    exact: true,
                })
                .click();
            await expect(
                page.getByRole('group', { name: 'Несохранённые настройки' }),
            ).toHaveCount(0);
            expect(patches).toEqual([
                { work_ua_age_from: 19 },
                { work_ua_age_from: 19 },
            ]);
            await page
                .getByRole('button', { name: 'Robota.ua', exact: true })
                .click();
            await expect(robotAge).toHaveValue('22');
            await page
                .getByRole('button', { name: 'Work.ua', exact: true })
                .click();
            await page
                .getByRole('checkbox', {
                    name: 'Київ Work.ua Удалённая работа',
                })
                .check();
            const workToggle = page.getByRole('switch', {
                name: 'Київ Work.ua',
                exact: true,
            });
            await workToggle.click();
            await page
                .getByRole('textbox', {
                    name: 'Київ Work.ua До, лет',
                    exact: true,
                })
                .fill('');
            await page
                .getByRole('button', { name: 'Robota.ua', exact: true })
                .click();
            const robotToggle = page.getByRole('switch', {
                name: 'Київ Robota.ua',
                exact: true,
            });
            await robotToggle.click();
            await robotAge.fill('23');
            await page
                .getByRole('button', {
                    name: 'Сохранить настройки',
                    exact: true,
                })
                .click();
            await expect(
                page.getByRole('group', { name: 'Несохранённые настройки' }),
            ).toHaveCount(0);
            expect(patches.at(-1)).toEqual({
                work_ua_remote: true,
                work_ua_enabled: false,
                work_ua_age_to: null,
                robota_ua_enabled: true,
                robota_ua_age_from: 23,
            });
            await page.reload();
            await expect(robotToggle).toBeChecked();
            await expect(robotAge).toHaveValue('23');
            await page
                .getByRole('button', { name: 'Work.ua', exact: true })
                .click();
            await expect(workToggle).toHaveCount(0);
            await page.locator('#region-visibility').click();
            await page
                .getByRole('option', { name: 'Выключенные', exact: true })
                .click();
            await expect(workToggle).not.toBeChecked();
            await expect(
                page.getByRole('textbox', {
                    name: 'Київ Work.ua До, лет',
                    exact: true,
                }),
            ).toHaveValue('');
            await workToggle.click();
            await page
                .getByRole('button', {
                    name: 'Сбросить изменения',
                    exact: true,
                })
                .click();
            await expect(workToggle).not.toBeChecked();
            await page.locator('#region-visibility').click();
            await page
                .getByRole('option', { name: 'Все города', exact: true })
                .click();
            await page
                .getByRole('textbox', { name: 'Город', exact: true })
                .fill('Львів');
            await expect(page.getByText('Київ', { exact: true })).toHaveCount(
                0,
            );
            await expect(
                page.getByText('Львів', { exact: true }),
            ).toBeVisible();
            await page
                .getByRole('textbox', { name: 'Город', exact: true })
                .fill('');
            await page.screenshot({
                path: info.outputPath('regions-saved.png'),
                fullPage: true,
            });
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
        });
    }
}

test('December feedback opening any client view never writes status and manual status moves filters', async ({
    page,
}) => {
    const fixture = await setup(page, 'client', true, 'new');
    for (const path of [
        '/app/candidates?status=new&selected=12',
        '/app/candidates/12',
        '/app/candidates?view=carousel&selected=12&status=new',
    ]) {
        await page.goto(path);
        await expect(page.locator('#candidate-status-12')).toBeVisible();
        await expect(page.locator('#candidate-status-12')).toContainText(
            'Новый',
        );
    }
    expect(
        fixture.requests.filter(
            (item) => item.path.endsWith('/status/') && item.method === 'PATCH',
        ),
    ).toEqual([]);
    await page.goto('/app/candidates?status=new&selected=12');
    await page.locator('#candidate-status-12').click();
    await page.getByRole('option', { name: 'Недозвон', exact: true }).click();
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
    await expect
        .poll(() =>
            fixture.requests
                .filter(
                    (item) =>
                        item.path.endsWith('/status/') &&
                        item.method === 'PATCH',
                )
                .map((item) => item.body),
        )
        .toEqual([{ status: 'no_answer' }]);
    await expect(
        page
            .getByRole('group', { name: 'Статусы кандидатов' })
            .getByRole('button'),
    ).toHaveCount(8);
    await expect(
        page.getByRole('button', { name: 'Недозвон 1' }),
    ).toBeVisible();
    await page.getByRole('button', { name: /^Недозвон/ }).click();
    await expect(page.locator('#candidate-status-12')).toContainText(
        'Недозвон',
    );
    await expect(
        page
            .getByRole('link', {
                name: /Оригинал|резюме на сайте|Открыть резюме/i,
            })
            .first(),
    ).toHaveAttribute(
        'href',
        `https://www.work.ua/resumes/${resumeExample.external_id}/`,
    );

    // The server ranks the older resume first after the status change.
    await page.route('**/api/v1/client/resumes/?*', (route) => {
        const url = new URL(route.request().url());
        const size = Number(url.searchParams.get('page_size')) || 5;
        const rows = [12, 13].map((id) => ({
            ...resumeExample,
            id,
            source: 'work_ua',
            full_name: 'Карточка ' + id,
            duplicates: {
                external_id: [],
                same_source_phone: [],
                other_source_phone: [],
            },
            visible_at: '2025-12-' + id + 'T08:00:00Z',
            note: {
                status_changed_at: id === 12 ? stamp : null,
                status: 'no_answer',
                comment: null,
                call_at: null,
                call_reminder_read: false,
            },
        }));
        return route.fulfill({ json: list(rows.slice(0, size), size, 2) });
    });
    await page.goto('/app/candidates?status=no_answer');
    await expect(page.locator('[data-candidate-row]').first()).toContainText(
        'Карточка 12',
    );
    await page.goto('/app/subscriptions');
    await expect(
        page.getByRole('link', { name: 'Помощь', exact: true }),
    ).toHaveAttribute('href', 'https://t.me/dmburko');
});

test('December feedback queue carousel crosses pages without mutations and recovers after failure', async ({
    page,
}) => {
    const fixture = await setup(page, 'admin');
    let fail = false;
    await page.route('**/api/v1/admin/resumes/**', async (route) => {
        const url = new URL(route.request().url());
        if (/statistics/.test(url.pathname)) {
            return route.fallback();
        }
        const detail = url.pathname.match(/resumes\/(\d+)\/$/);
        if (detail) {
            return route.fulfill({
                json: {
                    ...resumeExample,
                    id: Number(detail[1]),
                    full_name: 'Кандидат ' + detail[1],
                    source: 'work_ua',
                    search_city_id: 12,
                    accepted_at: null,
                    is_trash: false,
                },
            });
        }
        const pageNumber = Number(url.searchParams.get('page')) || 1;
        if (pageNumber === 2 && fail) {
            fail = false;
            return route.fulfill({
                status: 500,
                json: { detail: 'Временная ошибка' },
            });
        }
        const size = Number(url.searchParams.get('page_size')) || 5;
        const items = Array.from(
            { length: pageNumber === 1 ? 5 : 1 },
            (_, index) => ({
                ...resumeExample,
                source: 'work_ua',
                search_city_id: 12,
                id: (pageNumber - 1) * 5 + index + 12,
                full_name: 'Кандидат ' + ((pageNumber - 1) * 5 + index + 12),
                accepted_at: null,
                is_trash: false,
            }),
        );
        return route.fulfill({
            json: {
                ...list(items, Math.min(5, size), 6),
                current_page: pageNumber,
            },
        });
    });
    await page.goto('/admin/resumes?source=work&city=12&pageSize=5');
    await page
        .getByRole('button', { name: 'Обрабатывать каруселью', exact: true })
        .click();
    for (const id of [13, 14, 15, 16]) {
        await page
            .getByRole('button', { name: 'Следующее резюме', exact: true })
            .click();
        await expect(page).toHaveURL(new RegExp(`/admin/resumes/${id}\\?`));
    }
    fail = true;
    await page
        .getByRole('button', { name: 'Следующее резюме', exact: true })
        .click();
    await expect(
        page.getByText('Не удалось перейти к следующему резюме', {
            exact: true,
        }),
    ).toBeVisible();
    await page
        .getByRole('button', { name: 'Следующее резюме', exact: true })
        .click();
    await expect(page).toHaveURL(/admin\/resumes\/17\?.*page=2/);
    await page
        .getByRole('button', { name: 'Следующее резюме', exact: true })
        .click();
    await expect(page).toHaveURL(/admin\/resumes\?/);
    expect(
        fixture.requests.filter((item) =>
            ['DELETE', 'PATCH'].includes(item.method),
        ),
    ).toEqual([]);
});

test('December feedback partial status and note save retains the editor after leaving its filter', async ({
    page,
}) => {
    const fixture = await setup(page, 'client', true, 'new');
    let failNote = true;
    await page.route('**/api/v1/client/resumes/12/note/', (route) => {
        if (route.request().method() === 'PATCH' && failNote) {
            failNote = false;
            return route.fulfill({
                status: 500,
                json: { detail: 'Попробуйте позже' },
            });
        }
        return route.fallback();
    });
    await page.goto('/app/candidates?selected=12&status=new');
    await page
        .getByRole('textbox', { name: 'Текст заметки', exact: true })
        .fill('Сохранить этот черновик');
    await page.locator('#candidate-status-12').click();
    await page.getByRole('option', { name: 'Недозвон', exact: true }).click();
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
    await expect(
        page.getByText('Заметка не сохранена', { exact: true }),
    ).toBeVisible();
    await expect(
        page.getByRole('textbox', { name: 'Текст заметки', exact: true }),
    ).toHaveValue('Сохранить этот черновик');
    await expect(page.locator('#candidate-status-12')).toContainText(
        'Недозвон',
    );
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
    await expect(
        page.getByText('Изменения сохранены', { exact: true }),
    ).toBeVisible();
    expect(
        fixture.requests.filter(
            (item) => item.path.endsWith('/status/') && item.method === 'PATCH',
        ),
    ).toHaveLength(1);
    await page.getByRole('button', { name: /^Недозвон/ }).click();
    await expect(
        page.getByRole('textbox', { name: 'Текст заметки', exact: true }),
    ).toHaveValue('Сохранить этот черновик');
});

test('December feedback confirmed approval survives a failed next-page fetch without approving twice', async ({
    page,
}) => {
    await setup(page, 'admin');
    let approved = false;
    let fail = true;
    let approvals = 0;
    const candidates = Array.from({ length: 6 }, (_, index) => ({
        ...resumeExample,
        id: index + 12,
        full_name: 'Кандидат ' + (index + 12),
        accepted_at: null,
        is_trash: false,
    }));
    await page.route('**/api/v1/admin/resumes/**', async (route) => {
        const url = new URL(route.request().url());
        if (/statistics/.test(url.pathname)) {
            return route.fallback();
        }
        if (url.pathname.endsWith('/16/approve/')) {
            approvals++;
            approved = true;
            return route.fulfill({
                json: { ...candidates[4], accepted_at: stamp },
            });
        }
        const detail = url.pathname.match(/resumes\/(\d+)\/$/);
        if (detail) {
            return route.fulfill({
                json: candidates.find(
                    (candidate) => candidate.id === Number(detail[1]),
                ),
            });
        }
        if (approved && fail) {
            fail = false;
            return route.fulfill({
                status: 500,
                json: { detail: 'Временная ошибка' },
            });
        }
        const pageNumber = Number(url.searchParams.get('page')) || 1;
        const size = Number(url.searchParams.get('page_size')) || 5;
        const available = candidates.filter(
            (candidate) => !approved || candidate.id !== 16,
        );
        return route.fulfill({
            json: {
                ...list(
                    available.slice((pageNumber - 1) * size, pageNumber * size),
                    size,
                    available.length,
                ),
                current_page: pageNumber,
            },
        });
    });
    await page.goto('/admin/resumes/16?pageSize=5');
    await expect(page.getByText('5 из 6', { exact: false })).toBeVisible();
    await page
        .getByLabel('Контактный телефон', { exact: true })
        .fill('+380501112233');
    await page
        .getByRole('button', { name: 'Одобрить резюме', exact: true })
        .click();
    await expect(
        page.getByText('Не удалось перейти к следующему резюме', {
            exact: true,
        }),
    ).toBeVisible();
    await expect(
        page.getByRole('button', { name: 'Одобрить резюме', exact: true }),
    ).toBeDisabled();
    await page
        .getByRole('button', { name: 'Следующее резюме', exact: true })
        .click();
    await expect(page).toHaveURL(/admin\/resumes\/17\?/);
    expect(approvals).toBe(1);
});

for (const [theme, width] of [
    ['light', 1440],
    ['dark', 390],
    ['light', 320],
] as const) {
    test(`Purge date selection / ${theme} / ${width}`, async ({
        page,
    }, info) => {
        await page.setViewportSize({ width, height: 820 });
        await page.clock.setFixedTime(new Date('2026-12-14T12:00:00Z'));
        await page.addInitScript(
            (value) => localStorage.setItem('crm-theme', value),
            theme,
        );
        await setup(page, 'admin');
        const requests: unknown[] = [];
        await page.route('**/api/v1/admin/resumes/purge/', (route) => {
            const body = route.request().postDataJSON();
            requests.push(body);
            return route.fulfill({
                json: {
                    ...body,
                    created_until: '2026-12-14T12:00:00Z',
                    deleted: 4,
                },
            });
        });
        await page.goto('/admin/resumes');
        await page.getByRole('button', { name: 'Очистить выгрузку' }).click();
        const dialog = page.getByRole('dialog');
        const date = dialog.getByRole('button', { name: /Дата начала/ });
        const check = dialog.getByRole('button', { name: 'Проверить условия' });
        await dialog.getByText('Work.ua', { exact: true }).click();
        await expect(dialog.getByLabel('Work.ua')).toBeChecked();
        await expect(check).toBeDisabled();
        await page.screenshot({
            path: info.outputPath('purge.png'),
            animations: 'disabled',
        });
        await date.click();
        await expect(
            dialog.getByRole('gridcell', {
                name: '15 декабря 2026',
                exact: true,
            }),
        ).toBeDisabled();
        const day = dialog.getByRole('gridcell', {
            name: '10 декабря 2026',
            exact: true,
        });
        await day.click();
        await expect(day).toHaveAttribute('aria-selected', 'true');
        expect(
            await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        ).toBe(true);
        await page.screenshot({
            path: info.outputPath('calendar.png'),
            animations: 'disabled',
        });
        await dialog.getByRole('button', { name: 'Применить' }).click();
        await expect(date).toHaveText('10.12.2026');
        await expect(date).toBeFocused();
        await date.click();
        await dialog.getByRole('textbox', { name: 'Дата' }).fill('16.12.2026');
        await page.keyboard.press('Enter');
        await expect(dialog.getByRole('alert')).toHaveText(
            'Будущую дату выбрать нельзя',
        );
        await expect(
            dialog.getByRole('button', { name: 'Применить' }),
        ).toBeDisabled();
        await dialog.getByRole('button', { name: 'Назад' }).click();
        const allTime = dialog.getByLabel('За всё время');
        await allTime.check();
        await expect(date).toBeDisabled();
        await allTime.uncheck();
        await expect(date).toHaveText('10.12.2026');
        await dialog.getByLabel('Robota.ua').check();
        await check.click();
        await expect(
            dialog.getByText(/с 10.12.2026 включительно/),
        ).toBeVisible();
        expect(requests).toEqual([]);
        await dialog.getByRole('button', { name: 'Удалить навсегда' }).click();
        await expect(page.getByText('Удалено резюме: 4')).toBeVisible();
        expect(requests).toEqual([
            {
                source: ['work_ua', 'robota_ua'],
                created_from: '2026-12-09T22:00:00.000Z',
            },
        ]);
    });
}

for (const [theme, width] of [
    ['light', 390],
    ['dark', 1440],
    ['dark', 390],
    ['light', 1440],
] as const) {
    test(`13.12 edit, approve and purge / ${theme} / ${width}`, async ({
        page,
    }, info) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(
            (value) => localStorage.setItem('crm-theme', value),
            theme,
        );
        const fixture = await setup(page, 'admin');
        let uploaded = '';
        let purged: unknown;
        let payload: unknown;
        let record = {
            ...resumeExample,
            id: 12,
            accepted_at: null,
            is_trash: false,
            gender: null,
            search_city_id: null,
            phone: '+380500000000',
        };
        await page.route('**/api/v1/admin/resumes/12/', (route) => {
            if (route.request().method() === 'PATCH') {
                payload = route.request().postDataJSON();
                record = { ...record, ...route.request().postDataJSON() };
            }
            return route.fulfill({ json: record });
        });
        await page.route('**/api/v1/admin/resumes/12/approve/', (route) => {
            uploaded = route.request().postDataBuffer()?.toString() ?? '';
            return route.fulfill({
                json: { ...record, gender: 'female', accepted_at: stamp },
            });
        });
        await page.route('**/api/v1/admin/resumes/purge/', (route) => {
            purged = route.request().postDataJSON();
            return route.fulfill({
                json: {
                    source: ['work_ua'],
                    created_from: null,
                    created_until: stamp,
                    deleted: 4,
                },
            });
        });
        await page.goto('/admin/resumes/12');
        await page
            .getByRole('button', { name: 'Редактировать резюме' })
            .click();
        const dialog = page.getByRole('dialog');
        const name = dialog.getByLabel('ФИО', { exact: true });
        const city = dialog.locator('#edit-search-city');
        const cancel = dialog.getByRole('button', {
            name: 'Отмена',
            exact: true,
        });
        const save = dialog.getByRole('button', {
            name: 'Сохранить',
            exact: true,
        });
        if (width === 390) {
            await page.setViewportSize({ width: 320, height: 568 });
        }
        const titleBox = (await dialog.getByRole('heading').boundingBox())!;
        const closeBox = (await dialog
            .getByRole('button', { name: 'Закрыть окно' })
            .boundingBox())!;
        expect(titleBox.y + titleBox.height / 2).toBeCloseTo(
            closeBox.y + closeBox.height / 2,
            0,
        );
        expect(titleBox.x + titleBox.width).toBeLessThan(closeBox.x);
        const cityBox = (await city.boundingBox())!;
        const nameBox = (await name.boundingBox())!;
        const cancelBox = (await cancel.boundingBox())!;
        const saveBox = (await save.boundingBox())!;
        expect(nameBox.y).toBeGreaterThan(cityBox.y + cityBox.height);
        expect(nameBox.width).toBeCloseTo(cityBox.width, 0);
        expect(saveBox.y).toBe(cancelBox.y);
        expect(saveBox.width).toBeCloseTo(cancelBox.width, 0);
        expect(cancelBox.x).toBeCloseTo(nameBox.x, 0);
        expect(saveBox.x + saveBox.width).toBeCloseTo(
            nameBox.x + nameBox.width,
            0,
        );
        await expect(cancel).toBeInViewport();
        await page.screenshot({ path: info.outputPath('editor-top.png') });
        if (width === 390) {
            await page.setViewportSize({ width, height: 900 });
        }
        await name.fill('Пример');
        await page.locator('#edit-search-city').click();
        await page.getByRole('option', { name: 'Львів' }).click();
        await dialog.getByLabel('Возраст', { exact: true }).fill('61');
        await expect
            .poll(() =>
                dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
            )
            .toBe(true);
        await dialog
            .getByText('Фото кандидата', { exact: false })
            .first()
            .scrollIntoViewIfNeeded();
        await expect(save).toBeInViewport();
        await page.screenshot({ path: info.outputPath('editor.png') });
        await save.click();
        await expect(dialog).toHaveCount(0);
        expect(payload).toEqual({
            full_name: 'Пример',
            age: 61,
            search_city_id: 13,
        });
        await expect(
            page.getByText('Пример', { exact: true }).first(),
        ).toBeVisible();
        await page.locator('#approve-gender').click();
        await page.getByRole('option', { name: 'Женский' }).click();
        await page.locator('input[type=file]').setInputFiles({
            name: 'portrait.png',
            mimeType: 'image/png',
            buffer: Buffer.from(
                'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=',
                'base64',
            ),
        });
        await expect(page.getByAltText('Предпросмотр фото')).toBeVisible();
        await page.getByRole('button', { name: 'Одобрить резюме' }).click();
        await expect.poll(() => uploaded).toContain('portrait.png');
        expect(uploaded).toContain('female');
        await expect(page).toHaveURL(/admin\/resumes\?/);
        await page.getByRole('button', { name: 'Очистить выгрузку' }).click();
        await expect(
            dialog.getByRole('button', { name: 'Проверить условия' }),
        ).toBeDisabled();
        await dialog.getByLabel('Work.ua').check();
        await dialog.getByLabel('За всё время').check();
        await dialog.getByRole('button', { name: 'Проверить условия' }).click();
        expect(purged).toBeUndefined();
        await dialog.getByRole('button', { name: 'Удалить навсегда' }).click();
        await expect(page.getByText('Удалено резюме: 4')).toBeVisible();
        expect(purged).toEqual({ source: ['work_ua'] });
        expect(fixture.unexpected).toEqual([]);
    });
    test(`13.12 phone duplicates and manual status / ${theme} / ${width}`, async ({
        page,
    }, info) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(
            (value) => localStorage.setItem('crm-theme', value),
            theme,
        );
        const fixture = await setup(page, 'client', true, 'new');
        await page.route(/\/client\/resumes\/(12|19)\/$/, (route) => {
            const first = route.request().url().endsWith('/12/');
            return route.fulfill({
                json: {
                    ...resumeExample,
                    id: first ? 12 : 19,
                    external_id: first ? '18215508' : '26463942',
                    gender: first ? 'male' : 'female',
                    source: first ? 'work_ua' : 'robota_ua',
                    visible_at: stamp,
                    note: {
                        status_changed_at: null,
                        status: 'new',
                        call_at: null,
                        call_reminder_read: false,
                        comment: null,
                    },
                    duplicates: {
                        external_id: [{ id: 70, source: 'work_ua' }],
                        same_source_phone: first
                            ? []
                            : [{ id: 21, source: 'robota_ua' }],
                        other_source_phone: [
                            {
                                id: first ? 19 : 12,
                                source: first ? 'robota_ua' : 'work_ua',
                            },
                        ],
                    },
                },
            });
        });
        await page.route('**/client/resumes/19/status/', (route) =>
            route.fulfill({ json: { status: 'blacklist' } }),
        );
        await page.goto('/app/candidates/12');
        await expect(page.getByRole('link', { name: /№ 70/ })).toHaveCount(0);
        await expect(
            page.getByRole('link', { name: 'Открыть резюме на Work.ua' }),
        ).toHaveAttribute('href', 'https://www.work.ua/resumes/18215508/');
        await expect(page.getByText('Мужской', { exact: true })).toBeVisible();
        const link = page.getByRole('link', { name: '№ 19 (Чёрный список)' });
        await expect(link).toBeVisible();
        expect(
            await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
        ).toBe(true);
        const matches = page.getByRole('region', {
            name: 'Совпадения по телефону',
        });
        await matches.hover({ position: { x: 10, y: 10 } });
        await expect(link).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await page.screenshot({
            path: info.outputPath('duplicates.png'),
            fullPage: true,
        });
        await matches.click({ position: { x: 10, y: 10 } });
        await expect(
            page.getByRole('link', { name: 'Открыть резюме на Robota.ua' }),
        ).toHaveAttribute('href', 'https://robota.ua/candidates/26463942');
        await expect(
            page.getByRole('link', { name: '№ 12 (Новый)' }),
        ).toBeVisible();
        await expect(page.getByText('Женский', { exact: true })).toBeVisible();
        await expect(matches.getByRole('link')).toHaveCount(2);
        await expect(
            matches.getByRole('link', { name: /№ 21 / }),
        ).toHaveAttribute('href', /\/app\/candidates\/21/);
        await matches.click({ position: { x: 10, y: 10 } });
        await expect(page).toHaveURL(/\/app\/candidates\/19/);
        await page.locator('#candidate-status-19').click();
        await expect(page.getByRole('option')).toHaveCount(8);
        await page.keyboard.press('Escape');
        await matches.getByRole('link', { name: /№ 12 / }).press('Enter');
        await expect(page).toHaveURL(/\/app\/candidates\/12/);
        expect(fixture.requests.some((item) => item.method === 'PATCH')).toBe(
            false,
        );
        expect(fixture.unexpected).toEqual([]);
    });
}

for (const [theme, width] of [
    ['light', 390],
    ['dark', 1440],
] as const) {
    test(`13.12 independent user pages and expiry / ${theme} / ${width}`, async ({
        page,
    }, info) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(
            (value) => localStorage.setItem('crm-theme', value),
            theme,
        );
        await setup(page, 'admin');
        let noSubscriptions = false;
        await page.route('**/api/v1/admin/users/?*', (route) => {
            const params = new URL(route.request().url()).searchParams;
            const admins = Number(params.get('admins_page'));
            const clients = Number(params.get('users_page'));
            const row = {
                id: 5,
                is_staff: false,
                username: 'client' + clients,
                telegram: '@crm_demo_user',
                active_subscriptions: noSubscriptions
                    ? []
                    : [
                          {
                              id: 2,
                              source: 'work_ua',
                              starts_at: stamp,
                              ends_at: new Date(
                                  Date.now() + 30 * 86400000,
                              ).toISOString(),
                              created_at: stamp,
                          },
                          {
                              id: 1,
                              source: 'robota_ua',
                              starts_at: stamp,
                              ends_at: new Date(
                                  Date.now() +
                                      (clients === 1 ? 86400000 : -86400000),
                              ).toISOString(),
                              created_at: stamp,
                          },
                      ],
            };
            return route.fulfill({
                json: {
                    admins: list(
                        [
                            {
                                ...row,
                                id: 7,
                                username: 'admin' + admins,
                                active_subscriptions: [],
                            },
                        ],
                        4,
                        8,
                        admins,
                    ),
                    users: list([row], 4, 8, clients),
                },
            });
        });
        await page.goto('/admin/accounts');
        await expect(page.getByText(/истекает/).first()).toBeVisible();
        await expect(
            page.getByRole('link', { name: '@crm_demo_user' }),
        ).toHaveAttribute('href', 'https://t.me/crm_demo_user');
        const next = page.getByRole('button', {
            name: 'Следующие',
            exact: true,
        });
        await next.click();
        await expect(page.getByRole('link', { name: 'client2' })).toBeVisible();
        await expect(page.getByText(/Work\.ua до/)).toBeVisible();
        await expect(page.getByText(/Robota\.ua Подписка вышла/)).toBeVisible();
        await page
            .getByRole('button', { name: 'Администраторы', exact: true })
            .click();
        await expect(page.getByRole('link', { name: 'admin1' })).toBeVisible();
        await expect(page.getByText('Нет активных подписок')).toHaveCount(0);
        await next.click();
        await expect(page.getByRole('link', { name: 'admin2' })).toBeVisible();
        await page
            .getByRole('button', { name: 'Клиенты', exact: true })
            .click();
        await expect(page.getByRole('link', { name: 'client2' })).toBeVisible();
        await expect(
            page.getByRole('button', { name: 'Клиенты', exact: true }),
        ).toHaveAttribute('aria-pressed', 'true');
        await page.screenshot({
            animations: 'disabled',
            path: info.outputPath('clients.png'),
        });
        expect(
            await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
        ).toBe(true);
        noSubscriptions = true;
        await page.reload();
        await expect(page.getByText('Нет активных подписок')).toBeVisible();
        await expect(page.getByText(/Подписка вышла|Work\.ua до/)).toHaveCount(
            0,
        );
    });
    test(`13.12 accepted resume and split upload retry / ${theme} / ${width}`, async ({
        page,
    }, info) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(
            (value) => localStorage.setItem('crm-theme', value),
            theme,
        );
        await setup(page, 'admin');
        const row = {
            ...resumeExample,
            id: 15,
            full_name: 'Тест',
            age: 61,
            accepted_at: stamp,
            is_trash: false,
        };
        let edits = 0;
        let files = 0;
        await page.route('**/admin/resumes/?*', (route) => {
            const params = new URL(route.request().url()).searchParams;
            return route.fulfill({
                json: list(params.get('accepted') === 'true' ? [row] : [], 20),
            });
        });
        await page.route('**/admin/resumes/15/', (route) => {
            if (route.request().method() === 'PATCH') {
                if (
                    route
                        .request()
                        .headers()
                        ['content-type'].startsWith('multipart')
                ) {
                    files++;
                    if (files === 1) {
                        return route.fulfill({
                            status: 400,
                            json: { photo: ['Ошибка фото'] },
                        });
                    }
                } else {
                    edits++;
                    expect(route.request().postDataJSON()).toEqual({
                        age: null,
                    });
                }
            }
            return route.fulfill({ json: { ...row, age: edits ? null : 61 } });
        });
        await page.goto('/admin/resumes');
        await expect(
            page.getByRole('button', { name: 'Одобренные' }),
        ).toHaveCount(0);
        await page.screenshot({ path: info.outputPath('queue.png') });
        await page.goto('/admin/resumes/15');
        await page
            .getByRole('button', { name: 'Редактировать резюме' })
            .click();
        const dialog = page.getByRole('dialog');
        await dialog.getByLabel('Возраст', { exact: true }).fill('');
        await dialog.locator('input[type=file]').setInputFiles({
            name: 'portrait.png',
            mimeType: 'image/png',
            buffer: Buffer.from('fixture'),
        });
        await dialog
            .getByRole('button', { name: 'Сохранить', exact: true })
            .click();
        await expect(dialog.getByRole('alert')).toBeVisible();
        await dialog
            .getByRole('button', { name: 'Сохранить', exact: true })
            .click();
        await expect(dialog).toHaveCount(0);
        expect(edits).toBe(1);
        expect(files).toBe(2);
        await expect(
            page.getByRole('button', { name: 'Одобрить резюме' }),
        ).toHaveCount(0);
    });
}

for (const [theme, width] of [
    ['light', 1440],
    ['dark', 390],
    ['light', 320],
    ['dark', 1024],
] as const) {
    test(
        '14.12 client city and age filters ' + theme + ' ' + width,
        async ({ page }, info) => {
            await page.setViewportSize({ width, height: 820 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            await setup(page, 'client');
            const queries: URLSearchParams[] = [];
            page.on('request', (req) => {
                const url = new URL(req.url());
                if (url.pathname.endsWith('/client/resumes/'))
                    queries.push(url.searchParams);
            });
            await page.goto('/app/candidates?source=all');
            await page
                .getByRole('button', {
                    name: width < 1024 ? 'Фильтры' : 'Возраст и пол',
                    exact: true,
                })
                .click();
            await page.locator('#filter-city').click();
            for (const name of ['Київ', 'Львів'])
                await page.getByRole('option', { name }).click();
            await page.locator('#filter-ageFrom').fill('61');
            await page.locator('#filter-ageTo').fill('18');
            const apply = page.getByRole('button', {
                name: 'Применить',
                exact: true,
            });
            await expect(apply).toBeDisabled();
            await page.locator('#filter-ageTo').fill('65');
            await page.locator('#filter-gender').click();
            await page.getByRole('option', { name: 'Женский' }).click();
            await page.screenshot({ path: info.outputPath('filters.png') });
            await apply.click();
            await expect
                .poll(() =>
                    queries.some(
                        (q) =>
                            q.getAll('city_id').join(',') === '12,13' &&
                            q.get('age_from') === '61' &&
                            q.get('age_to') === '65' &&
                            q.get('gender') === 'female' &&
                            q.get('page_size') === '5',
                    ),
                )
                .toBe(true);
            await expect(page).toHaveURL(/city=12&city=13/);
            await expect(page.getByRole('dialog')).toHaveCount(0);
            await expect
                .poll(() =>
                    page.evaluate(
                        () =>
                            document.documentElement.scrollWidth <=
                            innerWidth + 1,
                    ),
                )
                .toBe(true);
            await expect(
                page.getByText('Тестовый кандидат', { exact: true }).first(),
            ).toBeVisible();
            await page.screenshot({ path: info.outputPath('list.png') });
        },
    );
    test(
        '14.12 admin cities and report ' + theme + ' ' + width,
        async ({ page }, info) => {
            await page.setViewportSize({ width, height: 820 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            await setup(page, 'admin');
            const requests: URLSearchParams[] = [];
            await page.route('**/api/v1/admin/resumes/?*', (route) => {
                const query = new URL(route.request().url()).searchParams;
                requests.push(query);
                const row = {
                    ...resumeExample,
                    search_city_id: 12,
                    accepted_at: null,
                    is_trash: false,
                };
                return route.fulfill({
                    json: list([
                        { ...row, id: 12, source: 'work_ua' },
                        { ...row, id: 13, source: 'robota_ua' },
                    ]),
                });
            });
            await page.goto('/admin/resumes');
            await page
                .getByRole('button', { name: 'Robota.ua', exact: true })
                .click();
            await expect(
                page.getByRole('button', { name: 'Robota.ua', exact: true }),
            ).toHaveAttribute('aria-pressed', 'true');
            await expect(
                page.getByRole('button', { name: /Львів/ }),
            ).toBeDisabled();
            await expect(
                page.getByRole('button', { name: /Одеса/ }),
            ).toHaveCount(0);
            await expect(
                page.getByRole('combobox', { name: 'Заполнение' }),
            ).toHaveCount(0);
            await page.screenshot({ path: info.outputPath('queue.png') });
            await page.getByRole('button', { name: /Київ/ }).click();
            await expect(page).toHaveURL(
                /resumes\/13\?.*source=robotaua.*city=12/,
            );
            expect(requests.length).toBeGreaterThan(0);
            for (const query of requests) {
                expect(query.get('city_id')).toBe('12');
                expect(query.get('accepted')).toBe('false');
                expect(query.has('filled') || query.has('is_trash')).toBe(
                    false,
                );
            }
            await page.route(
                '**/api/v1/admin/resumes/statistics/**',
                (route) => {
                    const q = new URL(route.request().url()).searchParams;
                    const metrics = {
                        new_count: 0,
                        duplicate_count: 0,
                        manually_approved: 0,
                        automatically_approved: 0,
                        pending_approval: 0,
                        total_approved: 0,
                    };
                    return route.fulfill({
                        json: {
                            ...metrics,
                            total_approved: 1275,
                            manually_approved: 1275,
                            new_count: 1275,
                            source: 'all',
                            start_at: q.get('start_at'),
                            end_at: q.get('end_at'),
                            sources: ['work_ua', 'robota_ua'].map((source) => ({
                                ...metrics,
                                source,
                                total_approved: source === 'work_ua' ? 1275 : 0,
                                manually_approved:
                                    source === 'work_ua' ? 1275 : 0,
                                new_count: source === 'work_ua' ? 1275 : 0,
                                cities: [
                                    {
                                        ...metrics,
                                        id: 12,
                                        name: 'Київ',
                                        total_approved:
                                            source === 'work_ua' ? 41 : 0,
                                        manually_approved:
                                            source === 'work_ua' ? 41 : 0,
                                        new_count:
                                            source === 'work_ua' ? 41 : 0,
                                    },
                                ],
                            })),
                        },
                    });
                },
            );
            await page.goto('/admin/statistics?source=all&period=7');
            for (const site of ['Work.ua', 'Robota.ua']) {
                const group = page.getByRole('region', {
                    name: 'По городам ' + site,
                });
                await expect(group).toContainText('Київ');
                await expect(group).toContainText('Дубли');
                if (site === 'Work.ua') {
                    await expect(group).toContainText('41 из 1275');
                    await expect(group).toContainText('1234');
                } else {
                    await expect(group).not.toContainText('Вне разбивки');
                }
            }
            await expect
                .poll(() =>
                    page.evaluate(
                        () =>
                            document.documentElement.scrollWidth <=
                            innerWidth + 1,
                    ),
                )
                .toBe(true);
            await page.screenshot({
                path: info.outputPath('report.png'),
                fullPage: true,
            });
        },
    );
}

test('14.12 manual form requires an active city for the selected source', async ({
    page,
}) => {
    await setup(page, 'admin');
    let payload: unknown;
    await page.route('**/api/v1/admin/resumes/', (route) => {
        if (route.request().method() !== 'POST') return route.fallback();
        payload = route.request().postDataJSON();
        return route.fulfill({
            status: 201,
            json: { ...resumeExample, search_city_id: 13 },
        });
    });
    await page.goto('/admin/resumes/import');
    await page.getByText('Вручную', { exact: true }).click();
    await page.locator('#manual-search-city').click();
    await page.getByRole('option', { name: 'Київ' }).click();
    await page.getByText('Robota.ua', { exact: true }).click();
    await expect(page.locator('#manual-search-city')).toHaveText(
        'Выберите город',
    );
    await page.locator('#manual-fullName').fill('Тестовый кандидат');
    await page.locator('#manual-jobTitle').fill('Менеджер');
    await page.locator('#manual-phone').fill('+380671234567');
    await page.locator('#manual-city').fill('Одеса');
    const submit = page.getByRole('button', {
        name: 'Добавить резюме',
        exact: true,
    });
    await submit.click();
    await expect(page.locator('#manual-search-city')).toHaveAttribute(
        'aria-invalid',
        'true',
    );
    expect(payload).toBeUndefined();
    await page.locator('#manual-search-city').click();
    await expect(page.getByRole('option', { name: 'Київ' })).toHaveCount(0);
    await page.getByRole('option', { name: 'Львів' }).click();
    await submit.click();
    await expect(
        page.getByText('Резюме добавлено', { exact: true }),
    ).toBeVisible();
    expect(payload).toMatchObject({
        source: 'robota_ua',
        search_city_id: 13,
        residence_city: 'Одеса',
    });
});

for (const [theme, width] of [
    ['light', 1920],
    ['dark', 1024],
] as const) {
    test('Resume metadata preview ' + theme, async ({ page }, info) => {
        await page.setViewportSize({ width, height: 1040 });
        await page.addInitScript(
            (value) => localStorage.setItem('crm-theme', value),
            theme,
        );
        await page.clock.setFixedTime(new Date('2026-12-14T12:00:00Z'));
        await setup(page, 'client');
        const candidate = {
            ...resumeExample,
            id: 12110,
            gender: 'male',
            full_name: 'Тестовый кандидат Львів 1',
            age: 22,
            residence_city: 'Львів',
            search_city_id: 13,
            job_title: 'Тестовое резюме — менеджер',
            source: 'robota_ua',
            visible_at: '2026-12-14T10:00:00Z',
            phone: '+380501112233',
            note: {
                status_changed_at: null,
                status: 'new',
                call_at: null,
                call_reminder_read: false,
                comment: null,
            },
            duplicates: {
                external_id: [],
                same_source_phone: [],
                other_source_phone: [{ id: 12100, source: 'work_ua' }],
            },
        };
        await page.route('**/client/resumes/12100/status/', (route) =>
            route.fulfill({ json: { status: 'new' } }),
        );
        await page.route('**/client/resumes/12110/', (route) =>
            route.fulfill({ json: candidate }),
        );
        await page.route(/\/client\/resumes\/\?/, (route) =>
            route.fulfill({
                json: list(
                    [candidate],
                    Number(
                        new URL(route.request().url()).searchParams.get(
                            'page_size',
                        ),
                    ),
                ),
            }),
        );
        await page.goto('/app/candidates?selected=12110');
        const preview = page.locator('[data-candidate-preview]');
        await expect(
            preview.getByRole('link', {
                name: /№ 12100 .*Новый.*Work.ua/,
            }),
        ).toBeVisible();
        await expect(
            preview.getByText('Мужской', { exact: true }),
        ).toBeVisible();
        await expect(
            preview.getByText('22 года', { exact: true }),
        ).toBeVisible();
        await expect(
            preview.getByText('№ 12110', { exact: true }),
        ).toBeVisible();
        expect(
            await preview.evaluate(
                (el) => el.scrollWidth <= el.clientWidth + 1,
            ),
        ).toBe(true);
        await expect(preview.locator('time')).toHaveText('14.12.2026');
        await expect(preview.getByText('№ 12110', { exact: true })).toHaveCSS(
            'font-variant-numeric',
            'normal',
        );
        await preview.screenshot({ path: info.outputPath('preview.png') });
    });
}

for (const [theme, width] of [
    ['light', 1440],
    ['dark', 390],
] as const) {
    test('Empty candidates reset ' + theme, async ({ page }, info) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(
            (value) => localStorage.setItem('crm-theme', value),
            theme,
        );
        await setup(page, 'client');
        await page.route(/\/client\/resumes\/\?/, (route) => {
            const params = new URL(route.request().url()).searchParams;
            if (!params.has('age_from')) return route.fallback();
            return route.fulfill({
                json: list([], Number(params.get('page_size'))),
            });
        });
        await page.goto(
            '/app/candidates?source=work&city=12&ageFrom=17&ageTo=22&gender=female',
        );
        await expect(
            page.getByText('Никого не нашли', { exact: true }),
        ).toBeVisible();
        await expect(
            page.getByRole('group', { name: 'Статусы кандидатов' }),
        ).toHaveCount(0);
        const reset = page.getByRole('button', {
            name: 'Сбросить фильтры',
            exact: true,
        });
        await expect(reset.locator('[data-refresh-icon]')).toBeVisible();
        await page.screenshot({ path: info.outputPath('empty.png') });
        await reset.click();
        await expect(
            page.locator('[data-candidate-row]').first(),
        ).toBeVisible();
        await expect(page).toHaveURL(
            /\/app\/candidates\?source=all(&selected=12)?$/,
        );
        if (width > 1023)
            await expect(
                page.getByRole('group', { name: 'Статусы кандидатов' }),
            ).toBeVisible();
    });
}

for (const [theme, width] of [
    ['light', 1440],
    ['dark', 390],
] as const) {
    test('15.12 scheduled calls ' + theme, async ({ page }, info) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(
            (value) => localStorage.setItem('crm-theme', value),
            theme,
        );
        const fixture = await setup(page, 'client');
        const call = {
            resume_id: 12,
            full_name: 'Тестовый кандидат',
            job_title: 'Менеджер',
            residence_city: 'Київ',
            phone: null,
            source: 'work_ua',
            call_at: '2026-12-15T12:15:00Z',
        };
        await page.route('**/client/calls/?*', (route) =>
            route.fulfill({
                json: list(
                    fixture.requests.some(
                        (r) => r.path.endsWith('/call/') && r.method === 'PUT',
                    )
                        ? []
                        : [call],
                ),
            }),
        );
        await page.goto('/app/notifications');
        await page.getByRole('button', { name: 'Перезвоны сегодня' }).click();
        await expect(
            page.getByRole('link', { name: 'Тестовый кандидат' }),
        ).toHaveAttribute('href', '/app/candidates/12');
        await expect(page.getByText('14:15', { exact: true })).toBeVisible();
        expect(
            await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
            ),
        ).toBe(true);
        await page.screenshot({ path: info.outputPath('calls.png') });
        await page
            .getByRole('button', { name: 'Перенести', exact: true })
            .click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.keyboard.press('Escape');
        await page
            .getByRole('button', { name: 'Отменить', exact: true })
            .click();
        await expect(page.getByText('На сегодня нет перезвонов')).toBeVisible();
        expect(
            fixture.requests.find(
                (r) => r.path.endsWith('/call/') && r.method === 'PUT',
            )?.body,
        ).toEqual({ call_at: null });
    });
}

for (const [theme, width] of [
    ['light', 1440],
    ['dark', 390],
] as const) {
    test(
        'City queue reuses one mixed page and recovers after concurrent processing ' +
            theme,
        async ({ page }, info) => {
            await page.setViewportSize({ width, height: 900 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            await setup(page, 'admin');
            let peerProcessed = false;
            const pages: number[] = [];
            const writes: string[] = [];
            await page.route('**/api/v1/admin/cities/?*', (route) => {
                const city = {
                    id: 12,
                    name: 'Київ',
                    enabled: true,
                    remote: false,
                    is_hidden: false,
                    source_id: 'kyiv',
                    age_from: null,
                    age_to: null,
                    processed_at: null,
                    pending_resumes_count: peerProcessed ? 4998 : 5000,
                };
                return route.fulfill({ json: { work_ua: list([city]) } });
            });
            function item(id: number) {
                return {
                    ...resumeExample,
                    id,
                    search_city_id: 12,
                    source: id % 2 === 0 ? 'work_ua' : 'robota_ua',
                    full_name: 'Кандидат ' + id,
                    is_trash: false,
                    accepted_at: null,
                };
            }
            await page.route('**/api/v1/admin/resumes/**', (route) => {
                const url = new URL(route.request().url());
                if (route.request().method() !== 'GET') {
                    writes.push(url.pathname);
                    return route.fulfill({
                        status: 409,
                        json: { detail: 'Уже обработано' },
                    });
                }
                if (url.pathname.endsWith('/resumes/')) {
                    pages.push(Number(url.searchParams.get('page')));
                    expect(url.searchParams.get('city_id')).toBe('12');
                    expect(url.searchParams.get('accepted')).toBe('false');
                    const rows = Array.from({ length: 100 }, (_, i) =>
                        item(i + 1 + (peerProcessed ? 4 : 0)),
                    );
                    return route.fulfill({
                        json: list(rows, 100, peerProcessed ? 9996 : 10000),
                    });
                }
                const id = Number(url.pathname.split('/').at(-2));
                return route.fulfill({
                    json: {
                        ...item(id),
                        accepted_at: peerProcessed && id <= 4 ? stamp : null,
                    },
                });
            });
            await page.goto('/admin/resumes');
            await page.getByRole('button', { name: /Київ/ }).click();
            await expect(page).toHaveURL(/resumes\/2\?/);
            await expect(page.getByText('Резюме 1 из 5000')).toBeVisible();
            peerProcessed = true;
            await page
                .getByRole('button', { name: 'Следующее резюме', exact: true })
                .click();
            await expect(page).toHaveURL(/resumes\/4\?/);
            await expect(
                page.getByText('Резюме уже обработано', { exact: true }),
            ).toBeVisible();
            await expect(
                page.getByRole('button', { name: 'Одобрить резюме' }),
            ).toHaveCount(0);
            expect(pages).toEqual([1]);
            await page.screenshot({ path: info.outputPath('concurrent.png') });
            await page
                .getByRole('button', {
                    name: 'К следующему резюме',
                    exact: true,
                })
                .click();
            await expect(page).toHaveURL(/resumes\/6\?/);
            await expect(page.getByText('Резюме 1 из 4998')).toBeVisible();
            expect(pages).toEqual([1, 1]);
            expect(writes).toEqual([]);
        },
    );
}

for (const [theme, width] of [
    ['light', 1440],
    ['dark', 390],
] as const) {
    test(
        'All upcoming callbacks include tomorrow, sort and move across pages / ' +
            theme,
        async ({ page }, info) => {
            await page.setViewportSize({ width, height: 900 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            const fixture = await setup(page, 'client');
            await page.clock.setFixedTime(new Date('2026-12-15T20:00:00Z'));
            const reads: number[] = [];
            await page.route('**/client/calls/?*', (route) =>
                route.fulfill({ json: list([]) }),
            );
            const contact = (id: number, at: string | null) => ({
                ...resumeExample,
                id,
                full_name: 'Звонок ' + id,
                source: id % 2 ? 'work_ua' : 'robota_ua',
                visible_at: stamp,
                duplicates: {
                    external_id: [],
                    same_source_phone: [],
                    other_source_phone: [],
                },
                note: {
                    status_changed_at: null,
                    status: 'new',
                    call_at: at,
                    comment: null,
                    call_reminder_read: true,
                },
            });
            const rows = [
                ...Array.from({ length: 8 }, (_, index) =>
                    contact(80 - index, '2026-12-18T18:00:00Z'),
                ),
                contact(1, null),
                contact(2, '2026-12-15T19:59:00Z'),
                contact(12, '2026-12-15T22:15:00Z'),
                contact(13, '2026-12-15T21:15:00Z'),
            ];
            await page.route('**/client/resumes/?*', (route) => {
                const params = new URL(route.request().url()).searchParams;
                if (params.get('ordering') !== 'oldest') {
                    return route.fallback();
                }
                const number = Number(params.get('page'));
                reads.push(number);
                expect(params.get('page_size')).toBe('100');
                expect(params.has('status') || params.has('has_note')).toBe(
                    false,
                );
                return route.fulfill({
                    json: list(
                        rows.slice((number - 1) * 6, number * 6),
                        6,
                        rows.length,
                        number,
                    ),
                });
            });
            await page.goto('/app/notifications');
            expect(reads).toEqual([]);
            await page.getByRole('button', { name: 'Все предстоящие' }).click();
            const links = page.getByRole('link', { name: /Звонок / });
            await expect(links).toHaveText([
                'Звонок 13',
                'Звонок 12',
                ...Array.from({ length: 7 }, (_, i) => 'Звонок ' + (73 + i)),
            ]);
            await expect(
                page.getByText('16.12.2026', { exact: true }),
            ).toBeVisible();
            await expect(
                page.getByText('15.12.2026', { exact: true }),
            ).toBeVisible();
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
            // StrictMode may abort the first request while mounting the tab.
            const initialReads = [...reads];
            expect(initialReads.slice(-2)).toEqual([1, 2]);
            await page.screenshot({ path: info.outputPath('upcoming.png') });
            await page
                .getByRole('button', { name: 'Страница 2', exact: true })
                .click();
            await expect(links).toHaveText(['Звонок 80']);
            await page
                .getByRole('button', { name: 'Страница 1', exact: true })
                .click();
            await page
                .getByRole('button', { name: 'Перенести', exact: true })
                .nth(1)
                .click();
            const dialog = page.getByRole('dialog');
            await expect(
                dialog.getByText('00:15', { exact: true }),
            ).toBeVisible();
            await dialog
                .getByRole('listbox', { name: 'Часы' })
                .getByRole('option', { name: '10', exact: true })
                .click();
            await dialog.getByRole('button', { name: 'Применить' }).click();
            await expect(
                page.getByText('10:15', { exact: true }),
            ).toBeVisible();
            expect(
                fixture.requests
                    .filter(
                        (r) => r.path.endsWith('/call/') && r.method === 'PUT',
                    )
                    .at(-1)?.body,
            ).toEqual({ call_at: '2026-12-16T08:15:00.000Z' });
            await page
                .getByRole('button', { name: 'Отменить', exact: true })
                .nth(1)
                .click();
            await expect(
                page.getByRole('link', { name: 'Звонок 12', exact: true }),
            ).toHaveCount(0);
            await expect(links.last()).toHaveText('Звонок 80');
            // Move the remaining call from late tonight to tomorrow in Kyiv.
            await page
                .getByRole('button', { name: 'Перенести', exact: true })
                .first()
                .click();
            await expect(
                dialog.getByText('23:15', { exact: true }),
            ).toBeVisible();
            await dialog.getByLabel('16 декабря 2026', { exact: true }).click();
            await dialog.getByRole('button', { name: 'Применить' }).click();
            await expect(
                page.getByText('16.12.2026', { exact: true }),
            ).toBeVisible();
            await expect(
                page.getByText('15.12.2026', { exact: true }),
            ).toHaveCount(0);
            expect(
                fixture.requests
                    .filter(
                        (r) => r.path.endsWith('/call/') && r.method === 'PUT',
                    )
                    .at(-1)?.body,
            ).toEqual({ call_at: '2026-12-16T21:15:00.000Z' });
            expect(reads).toEqual(initialReads);
        },
    );
}

for (const [theme, width] of [
    ['light', 1440],
    ['dark', 390],
] as const) {
    test(`Regions nationwide / ${theme} / ${width}`, async ({ page }, info) => {
        await page.setViewportSize({ width, height: 800 });
        await page.addInitScript(
            (theme) => localStorage.setItem('crm-theme', theme),
            theme,
        );
        await setup(page, 'admin');
        const writes: unknown[] = [];
        const saved = {
            id: 91,
            is_hidden: false,
            work_ua_processed_at: null,
            robota_ua_processed_at: null,
        };
        await page.route('**/api/v1/admin/cities/**', async (route) => {
            const request = route.request();
            const url = new URL(request.url());
            if (request.method() === 'GET') {
                const site = url.searchParams.get('source')!;
                if (url.searchParams.get('is_hidden') === 'true') {
                    return route.fulfill({ json: { [site]: list([]) } });
                }
                const city = {
                    id: 12,
                    name: 'Київ',
                    enabled: true,
                    remote: true,
                    is_hidden: false,
                    source_id: 'kyiv',
                    age_from: null,
                    age_to: null,
                    processed_at: null,
                    pending_resumes_count: 0,
                };
                return route.fulfill({ json: { [site]: list([city], 100) } });
            }
            const data = request.postDataJSON();
            writes.push({
                method: request.method(),
                path: apiPath(url),
                data,
            });
            Object.assign(saved, data);
            return route.fulfill({
                status: request.method() === 'POST' ? 201 : 200,
                json: saved,
            });
        });
        await page.goto('/admin/regions');
        await expect(page.getByText('Київ', { exact: true })).toBeVisible();
        const open = page.getByRole('button', {
            name: 'Удалённая работа',
            exact: true,
        });
        await open.click();
        const dialog = page.getByRole('dialog');
        await expect(dialog.getByLabel('Название города')).toHaveCount(0);
        const save = dialog.getByRole('button', { name: 'Сохранить' });
        await save.click();
        await expect(
            dialog.getByText('Включите хотя бы один источник.'),
        ).toBeVisible();
        await dialog
            .getByRole('switch', { name: 'Work.ua: включить источник' })
            .click();
        await dialog.locator('#city-create-work-from').fill('21');
        await save.click();
        await expect(dialog).toHaveCount(0);
        expect(writes).toEqual([
            {
                method: 'POST',
                path: '/api/v1/admin/cities/',
                data: expect.objectContaining({
                    work_ua_remote: true,
                    work_ua_id: 'remote',
                    work_ua_enabled: true,
                    work_ua_age_from: 21,
                    robota_ua_id: '',
                    robota_ua_enabled: false,
                }),
            },
        ]);
        await open.click();
        await expect(dialog.locator('#city-create-work-from')).toHaveValue(
            '21',
        );
        await dialog
            .getByRole('switch', { name: 'Robota.ua: включить источник' })
            .click();
        await save.click();
        await expect(
            dialog.getByText('Укажите ID региона «Вся Украина» для Robota.ua.'),
        ).toBeVisible();
        await dialog
            .getByLabel('ID региона «Вся Украина» на Robota.ua')
            .fill('456');
        expect(
            await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        ).toBe(true);
        await page.screenshot({ path: info.outputPath('nationwide.png') });
        await save.click();
        await expect(dialog).toHaveCount(0);
        expect(writes).toHaveLength(2);
        expect(writes[1]).toEqual({
            method: 'PATCH',
            path: '/api/v1/admin/cities/91/',
            data: { robota_ua_id: '456', robota_ua_enabled: true },
        });
    });
}

test('Upcoming calls show today and partial results during a slow scan across tabs', async ({
    page,
}, info) => {
    await setup(page, 'client');
    await page.clock.setFixedTime(new Date('2026-12-15T08:00:00Z'));
    const call = {
        resume_id: 12,
        full_name: 'Ближайший звонок',
        job_title: null,
        residence_city: null,
        phone: null,
        source: 'work_ua',
        call_at: '2026-12-15T09:00:00Z',
    };
    const contact = (id: number, name: string, at: string | null) => ({
        ...resumeExample,
        id,
        full_name: name,
        source: 'work_ua',
        visible_at: stamp,
        duplicates: {
            external_id: [],
            same_source_phone: [],
            other_source_phone: [],
        },
        note: {
            status_changed_at: null,
            status: 'new',
            call_at: at,
            comment: null,
            call_reminder_read: false,
        },
    });
    let finishFirst!: () => void;
    let finishLast!: () => void;
    const first = new Promise<void>((resolve) => {
        finishFirst = resolve;
    });
    const last = new Promise<void>((resolve) => {
        finishLast = resolve;
    });
    const reads: number[] = [];
    await page.route('**/client/calls/?*', (route) =>
        route.fulfill({ json: list([call]) }),
    );
    await page.route('**/client/resumes/?*', async (route) => {
        const params = new URL(route.request().url()).searchParams;
        if (params.get('ordering') !== 'oldest') {
            return route.fallback();
        }
        const number = Number(params.get('page'));
        reads.push(number);
        if (number === 1) {
            await first;
        }
        if (number === 4) {
            await last;
        }
        const rows = [
            [
                contact(12, call.full_name, call.call_at),
                contact(13, 'Позже', '2026-12-17T09:00:00Z'),
            ],
            [
                contact(14, 'Другой', null),
                contact(15, 'Прошлый', '2026-12-15T07:00:00Z'),
            ],
            [contact(16, 'Без звонка', null), contact(17, 'Пропустить', null)],
            [contact(18, 'Завтра', '2026-12-16T09:00:00Z')],
        ];
        return route.fulfill({ json: list(rows[number - 1], 2, 7, number) });
    });
    await page.goto('/app/notifications');
    const tabs = page.getByRole('group', { name: 'Раздел уведомлений' });
    const upcoming = tabs.getByRole('button', { name: 'Все предстоящие' });
    await upcoming.click();
    const busy = page.locator('section[aria-busy="true"]');
    await expect(
        busy.getByRole('link', { name: call.full_name }),
    ).toBeVisible();
    await expect(page.getByText(/Проверяем расписание/)).toHaveCount(0);
    await expect(page.getByText('Нет предстоящих перезвонов')).toHaveCount(0);
    await page.screenshot({ path: info.outputPath('preview.png') });
    finishFirst();
    await expect(busy.getByRole('link', { name: 'Позже' })).toBeVisible();
    await expect
        .poll(() => reads.filter((n) => n > 1).sort())
        .toEqual([2, 3, 4]);
    await expect(busy.getByRole('link', { name: call.full_name })).toHaveCount(
        1,
    );
    const started = [...reads];
    await tabs.getByRole('button', { name: 'Перезвоны сегодня' }).click();
    await expect(
        page.getByRole('link', { name: call.full_name }),
    ).toBeVisible();
    await tabs
        .getByRole('button', { name: 'Уведомления', exact: true })
        .click();
    await upcoming.click();
    await expect(busy.getByRole('link', { name: 'Позже' })).toBeVisible();
    finishLast();
    await expect(busy).toHaveCount(0);
    await expect(page.locator('article').getByRole('link')).toHaveText([
        call.full_name,
        'Завтра',
        'Позже',
    ]);
    expect(reads).toEqual(started);
});

test('Upcoming calls show a retry after failure and never report a partial scan as empty', async ({
    page,
}) => {
    await setup(page, 'client');
    await page.route('**/client/calls/?*', (route) =>
        route.fulfill({ json: list([]) }),
    );
    let fail = true;
    await page.route('**/client/resumes/?*', (route) => {
        if (fail) {
            return route.fulfill({ status: 503, json: { detail: 'Ошибка' } });
        }
        return route.fulfill({ json: list([], 100) });
    });
    await page.goto('/app/notifications?view=upcoming');
    await expect(
        page.getByText('Не удалось загрузить перезвоны'),
    ).toBeVisible();
    await expect(page.getByText('Нет предстоящих перезвонов')).toHaveCount(0);
    fail = false;
    await page.getByRole('button', { name: 'Обновить' }).click();
    await expect(page.getByText('Нет предстоящих перезвонов')).toBeVisible();
});
