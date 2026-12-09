import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';
import { resumeExample } from '../support/contract-examples';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`reject resume uses DELETE / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            test.setTimeout(90000);
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            let attempts = 0;
            let deleted = false;
            let release!: () => void;
            const gate = new Promise<void>((resolve) => {
                release = resolve;
            });
            // All resume traffic is confined to published DTO fixtures; no real deletion.
            await page.route('**/api/v1/admin/resumes/**', async (route) => {
                const url = new URL(route.request().url());
                if (url.pathname.endsWith('/statistics/')) {
                    await route.fulfill({
                        status: 503,
                        json: {
                            detail: 'Statistics unavailable in this deletion scenario',
                        },
                    });
                    return;
                }
                if (url.pathname === '/api/v1/admin/resumes/') {
                    expect(route.request().method()).toBe('GET');
                    const results = deleted
                        ? []
                        : [
                              {
                                  ...resumeExample,
                                  id: 900001,
                                  full_name: 'Проверка отклонения',
                                  photo_url: null,
                                  accepted_at: null,
                                  is_trash: false,
                              },
                          ];
                    await route.fulfill({
                        json: {
                            count: results.length,
                            results,
                            next: null,
                            previous: null,
                            current_page: 1,
                            total_pages: 1,
                            page_size: 20,
                            items_on_page: results.length,
                        },
                    });
                } else {
                    expect(url.pathname).toBe('/api/v1/admin/resumes/900001/');
                    expect(route.request().method()).toBe('DELETE');
                    expect(route.request().postData()).toBeNull();
                    attempts++;
                    if (attempts === 1) {
                        await route.fulfill({
                            status: 500,
                            json: {
                                detail: 'Не удалось отклонить резюме. Попробуйте позже.',
                            },
                        });
                    } else {
                        await gate;
                        deleted = true;
                        await route.fulfill({ status: 204 });
                    }
                }
            });
            await login(page);
            await page
                .locator(
                    width < 1024
                        ? '[data-queue-mobile-row]'
                        : '[data-queue-row]',
                )
                .first()
                .click();
            const decision = page.getByRole('complementary', {
                name: 'Решение администратора',
            });
            await expect(decision).toBeVisible();
            await expect(
                decision.getByRole('heading', { name: 'Последнее действие' }),
            ).toHaveCount(0);
            await expect(
                decision.getByText('Данные о последнем действии недоступны'),
            ).toHaveCount(0);
            await expect(
                decision.getByText(/Пропуск пока недоступен/),
            ).toHaveCount(0);
            await expect(decision.getByRole('separator')).toHaveCount(0);
            await expect(
                decision.getByRole('button', {
                    name: 'Одобрить резюме',
                    exact: true,
                }),
            ).toBeEnabled();
            await expect(
                decision.getByRole('button', {
                    name: 'Пропустить',
                    exact: true,
                }),
            ).toBeEnabled();
            await page.screenshot({
                path: info.outputPath('moderation.png'),
                fullPage: true,
                animations: 'disabled',
            });
            await page
                .getByRole('button', { name: 'Отклонить', exact: true })
                .click();
            const dialog = page.getByRole('dialog', {
                name: 'Отклонить резюме?',
            });
            await expect(
                dialog.getByLabel('Комментарий к решению, необязательно'),
            ).toBeDisabled();
            const cancel = dialog.getByRole('button', {
                name: 'Вернуться к резюме',
                exact: true,
            });
            const confirm = dialog.getByRole('button', {
                name: 'Отклонить резюме',
                exact: true,
            });
            const left = (await cancel.boundingBox())!;
            const right = (await confirm.boundingBox())!;
            expect(Math.abs(left.width - right.width)).toBeLessThan(1);
            expect(Math.abs(left.y - right.y)).toBeLessThan(1);
            const fills = await cancel.evaluate((el) => {
                const parent = el.parentElement!;
                return (
                    Math.abs(
                        parent.getBoundingClientRect().width -
                            [...parent.children].reduce(
                                (sum, child) =>
                                    sum + child.getBoundingClientRect().width,
                                0,
                            ) -
                            parseFloat(getComputedStyle(parent).columnGap),
                    ) < 1
                );
            });
            expect(fills).toBe(true);
            await page.screenshot({
                path: info.outputPath('reject-dialog.png'),
                fullPage: true,
                animations: 'disabled',
            });
            await confirm.click();
            await expect(dialog).toBeVisible();
            await expect(
                page.getByRole('region', { name: 'Уведомления действий' }),
            ).toContainText('Не удалось отклонить резюме');
            expect(deleted).toBe(false);
            await dialog
                .getByRole('button', { name: 'Повторить', exact: true })
                .click();
            await expect.poll(() => attempts).toBe(2);
            await expect(cancel).toBeDisabled();
            await expect(
                dialog.locator('button[aria-busy="true"]'),
            ).toHaveCount(1);
            await expect(
                page.getByText('Дождитесь завершения операции', {
                    exact: true,
                }),
            ).toHaveCount(0);
            release();
            await expect(dialog).toHaveCount(0);
            await expect(page).toHaveURL(/\/admin\/resumes(?:\?|$)/);
            await expect(
                page.locator('[data-queue-row], [data-queue-mobile-row]'),
            ).toHaveCount(0);
            expect(deleted).toBe(true);
            await expect(
                page.getByRole('region', { name: 'Уведомления действий' }),
            ).toContainText('Резюме отклонено');
        });
    }
}
