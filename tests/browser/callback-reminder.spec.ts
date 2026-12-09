import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';
import { resumeExample } from '../support/contract-examples';
import type { CallbackReminderInput } from '../../src/shared/api/contracts';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`callback feedback and scheduled state / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            test.setTimeout(90000);
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            let runtimeModule = '';
            page.on('request', (request) => {
                if (new URL(request.url()).pathname === '/src/app/runtime.ts') {
                    runtimeModule = request.url();
                }
            });
            // Contract examples are isolated to the test; no server-side candidate writes.
            await page.route('**/api/v1/client/resumes/**', async (route) => {
                const url = new URL(route.request().url());
                if (url.pathname === '/api/v1/client/resumes/') {
                    await route.fulfill({
                        json: {
                            count: 1,
                            next: null,
                            previous: null,
                            current_page: 1,
                            total_pages: 1,
                            page_size: 5,
                            items_on_page: 1,
                            results: [
                                {
                                    ...resumeExample,
                                    id: 900001,
                                    full_name: 'Проверка напоминания',
                                    phone: null,
                                    photo_url: null,
                                },
                            ],
                        },
                    });
                } else if (/\/(status|note)\/$/.test(url.pathname)) {
                    expect(route.request().method()).toBe('GET');
                    await route.fulfill({
                        json: url.pathname.endsWith('/status/')
                            ? { status: 'callback' }
                            : { comment: '' },
                    });
                } else {
                    await route.continue();
                }
            });
            await login(page, 'client');
            if (width < 1024) {
                await page
                    .getByRole('button', {
                        name: 'Открыть карточку',
                        exact: true,
                    })
                    .click();
            }
            const trigger = page.getByRole('button', {
                name: 'Напомнить о перезвоне',
                exact: true,
            });
            await expect(trigger).toBeVisible({ timeout: 45000 });
            await page.clock.install({
                time: new Date('2026-12-08T12:00:00Z'),
            });
            await page.clock.pauseAt(new Date('2026-12-08T12:00:00Z'));
            await trigger.click();
            const schedule = page.getByRole('button', {
                name: 'Поставить напоминание',
                exact: true,
            });
            const notices = page.getByRole('region', {
                name: 'Уведомления действий',
            });
            await schedule.click();
            await page.clock.runFor(50);
            await expect(notices).toContainText('Напоминание пока недоступно');
            await page.clock.runFor(4800);
            await expect(notices).toBeVisible();
            await page.clock.runFor(250);
            await expect(notices).toHaveCount(0);
            await expect(
                page.getByRole('button', { name: /^Перезвон запланирован/ }),
            ).toHaveCount(0);

            // Other failures and future success are controlled service responses only.
            for (const outcome of ['error', 'throw'] as const) {
                await page.evaluate(
                    async ({ modulePath, outcome }) => {
                        if (!modulePath)
                            throw new Error('Runtime was not loaded');
                        const { runtime } = await import(modulePath);
                        runtime.services.notifications.scheduleCallback =
                            async () => {
                                if (outcome === 'throw')
                                    throw new Error('Test failure');
                                return {
                                    kind: 'error',
                                    code: 'network',
                                    message: 'Проверка сетевой ошибки',
                                };
                            };
                    },
                    { modulePath: runtimeModule, outcome },
                );
                await schedule.click();
                await page.clock.runFor(50);
                await expect(notices).toContainText(
                    'Не удалось поставить напоминание',
                );
                await page.clock.runFor(5100);
                await expect(notices).toHaveCount(0);
            }

            await page
                .getByRole('button', {
                    name: 'Выбрать своё время',
                    exact: true,
                })
                .click();
            const dialog = page.getByRole('dialog', {
                name: 'Своё время перезвона',
            });
            await dialog
                .getByRole('button', { name: 'Применить', exact: true })
                .click();
            const clearTime = page.getByRole('button', {
                name: 'Удалить своё время',
                exact: true,
            });
            await expect(clearTime).toBeVisible();
            await page.evaluate(async (modulePath) => {
                const { runtime } = await import(modulePath);
                runtime.services.notifications.scheduleCallback = async (
                    input: CallbackReminderInput,
                ) => {
                    await new Promise<void>((resolve) =>
                        window.addEventListener(
                            'test:reminder-saved',
                            () => resolve(),
                            {
                                once: true,
                            },
                        ),
                    );
                    return {
                        kind: 'ok',
                        data: {
                            id: 'test-reminder',
                            kind: 'callback',
                            title: 'Перезвон',
                            body: '',
                            createdAt: new Date().toISOString(),
                            read: false,
                            source: 'work',
                            candidateId: input.candidateId,
                            dueAt: '2026-12-08T13:45:00Z',
                        },
                    };
                };
            }, runtimeModule);
            await schedule.click();
            await page.clock.runFor(50);
            await expect(
                page
                    .getByRole('group', { name: 'Когда напомнить о перезвоне' })
                    .getByRole('button', {
                        name: 'Ставим напоминание…',
                        exact: true,
                    }),
            ).toHaveAttribute('aria-busy', 'true');
            await expect(clearTime).toHaveCount(0);
            await page.evaluate(() =>
                window.dispatchEvent(new Event('test:reminder-saved')),
            );
            await page.clock.runFor(50);
            const scheduled = page.getByRole('button', {
                name: 'Перезвон запланирован на сегодня, 13:45',
                exact: true,
            });
            await expect(scheduled).toBeVisible();
            await expect(schedule).toHaveCount(0);
            await expect(clearTime).toHaveCount(0);
            await expect(notices).toContainText(
                'Уведомление о перезвоне поставлено',
            );
            await page.clock.runFor(5100);
            await expect(notices).toHaveCount(0);
            await expect(scheduled).toBeVisible();
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
            await page.clock.resume();
            await scheduled.scrollIntoViewIfNeeded();
            await page.screenshot({
                path: info.outputPath('scheduled-reminder.png'),
                fullPage: true,
            });
        });
    }
}
