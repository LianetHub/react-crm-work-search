import { apiPath } from '../support/api-path';
import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';
import { resumeExample } from '../support/contract-examples';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        for (const valid of [false, true]) {
            test(`messenger visibility and error expiry / ${theme} / ${width} / ${valid}`, async ({
                page,
            }, info) => {
                await page.setViewportSize({ width, height: 1000 });
                await page.addInitScript(
                    (value) => localStorage.setItem('crm-theme', value),
                    theme,
                );
                await page.route(
                    '**/api/v1/client/resumes/**',
                    async (route) => {
                        const path = apiPath(route.request().url());
                        expect(route.request().method()).toBe('GET');
                        if (path === '/api/v1/client/resumes/') {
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
                                            full_name: 'Проверка контактов',
                                            phone: valid
                                                ? '+12025550123'
                                                : '888056565656565656565656565656',
                                            photo_url: null,
                                        },
                                    ],
                                },
                            });
                        } else if (path.endsWith('/status/')) {
                            await route.fulfill({ json: { status: 'viewed' } });
                        } else if (path.endsWith('/note/')) {
                            await route.fulfill({ json: { comment: '' } });
                        } else {
                            await route.continue();
                        }
                    },
                );
                await login(page, 'client');
                if (width < 1024) {
                    await page
                        .getByRole('button', {
                            name: 'Открыть карточку',
                            exact: true,
                        })
                        .click();
                }
                await expect(
                    page.getByRole('textbox', {
                        name: 'Текст заметки',
                        exact: true,
                    }),
                ).toBeEnabled();
                for (const name of ['Telegram', 'WhatsApp']) {
                    await expect(
                        page.getByRole('button', { name, exact: true }),
                    ).toHaveCount(valid ? 1 : 0);
                }
                await expect(
                    page.getByRole('button', { name: 'Viber', exact: true }),
                ).toHaveCount(0);
                await page.screenshot({
                    path: info.outputPath('contacts.png'),
                    fullPage: true,
                    animations: 'disabled',
                });
                if (valid) {
                    // Simulate a blocked popup without contacting an actual messenger account.
                    await page.evaluate(() => {
                        window.open = () => null;
                    });
                    await page.clock.install({
                        time: new Date('2026-12-08T12:00:00Z'),
                    });
                    await page.clock.pauseAt(new Date('2026-12-08T12:00:00Z'));
                    await page
                        .getByRole('button', { name: 'Telegram', exact: true })
                        .click();
                    const notices = page.getByRole('region', {
                        name: 'Уведомления действий',
                    });
                    await expect(notices).toContainText(
                        'Не удалось открыть мессенджер',
                    );
                    await page.clock.runFor(4900);
                    await expect(notices).toBeVisible();
                    await page.clock.runFor(100);
                    await expect(notices).toHaveCount(0);
                }
            });
        }
    }
}
