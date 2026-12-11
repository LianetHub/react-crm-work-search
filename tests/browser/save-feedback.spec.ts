import { apiPath } from '../support/api-path';
import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';
import { resumeExample } from '../support/contract-examples';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`save feedback only after response / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            let release: (() => void) | undefined;
            let fail = false;
            let savedNote = '';
            await page.route('**/api/v1/client/resumes/**', async (route) => {
                const path = apiPath(route.request().url());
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
                                    full_name: 'Проверка сохранения',
                                    photo_url: null,
                                },
                            ],
                        },
                    });
                } else if (path.endsWith('/status/')) {
                    await route.fulfill({ json: { status: 'viewed' } });
                } else if (path.endsWith('/note/')) {
                    if (route.request().method() === 'PATCH') {
                        await new Promise<void>((resolve) => {
                            release = resolve;
                        });
                        if (fail) {
                            await route.fulfill({
                                status: 500,
                                json: { detail: 'Ошибка сохранения' },
                            });
                            return;
                        }
                        savedNote = route.request().postDataJSON().comment;
                    }
                    await route.fulfill({ json: { comment: savedNote } });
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
            const field = page.getByRole('textbox', {
                name: 'Текст заметки',
                exact: true,
            });
            const save = page.getByRole('button', {
                name:
                    width < 1024
                        ? /^(Сохранить изменения|Сохраняем изменения…)$/
                        : 'Сохранить',
                exact: true,
            });
            const notices = page.getByRole('region', {
                name: 'Уведомления действий',
            });
            await expect(field).toBeEnabled();
            for (const error of [false, true]) {
                fail = error;
                release = undefined;
                await field.fill(
                    error ? 'Повторный звонок' : 'Позвонить завтра',
                );
                await save.click();
                await expect.poll(() => Boolean(release)).toBe(true);
                await expect(save).toHaveAttribute('aria-busy', 'true');
                await expect(notices).toHaveCount(0);
                await page.screenshot({
                    path: info.outputPath(
                        error ? 'retry-pending.png' : 'saving.png',
                    ),
                    fullPage: true,
                    animations: 'disabled',
                });
                release!();
                await expect(notices).toContainText(
                    error ? 'Заметка не сохранена' : 'Изменения сохранены',
                );
                await expect(save).not.toHaveAttribute('aria-busy', 'true');
                if (error) {
                    await expect(field).toHaveValue('Повторный звонок');
                }
                await notices
                    .getByRole('button', { name: 'Закрыть уведомление' })
                    .click();
                await expect(notices).toHaveCount(0);
            }
        });
    }
}
