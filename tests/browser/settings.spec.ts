import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`Telegram forms without API / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            test.setTimeout(90000);
            await page.setViewportSize({ width, height: 900 });
            await page.addInitScript(
                (theme) => localStorage.setItem('crm-theme', theme),
                theme,
            );
            await login(page, 'admin');
            const writes: string[] = [];
            page.on('request', (request) => {
                if (
                    request.url().includes('/api/v1/admin/') &&
                    request.method() !== 'GET'
                ) {
                    writes.push(new URL(request.url()).pathname);
                }
            });
            await page.goto('/admin/settings/telegram');
            await expect(
                page.getByRole('heading', { name: 'Подключение бота' }),
            ).toBeVisible();
            await expect(
                page.getByRole('region', { name: 'Уведомления действий' }),
            ).toHaveCount(0);
            const notices = page.getByRole('region', {
                name: 'Уведомления действий',
            });
            await page
                .getByRole('button', {
                    name: 'Проверить доставку',
                    exact: true,
                })
                .click();
            await expect(notices).toContainText(
                'Не удалось проверить доставку: API пока нет.',
            );
            await page
                .getByRole('button', { name: 'Подключить бота', exact: true })
                .click();
            const token = page.getByLabel('Новый токен бота');
            await expect(token).toHaveAttribute('type', 'password');
            await token.fill('test-token-not-a-real-secret');
            await page
                .getByRole('button', { name: 'Подключить бота', exact: true })
                .click();
            await expect(notices).toContainText(
                'Не удалось подключить бота: API пока нет.',
            );
            await expect(token).toHaveValue('');
            await page
                .getByRole('button', { name: 'Отмена', exact: true })
                .click();
            await page
                .getByRole('button', {
                    name: 'Добавить направление',
                    exact: true,
                })
                .click();
            await page
                .getByLabel('Название', { exact: true })
                .fill('События CRM');
            await page
                .getByLabel('Канал или группа', { exact: true })
                .fill('@crm_test_channel');
            await page
                .getByRole('button', { name: 'Проверить адрес и права' })
                .click();
            await expect(notices).toContainText(
                'Не удалось проверить адрес и права бота: API пока нет.',
            );
            await page
                .getByRole('button', { name: 'Сохранить направление' })
                .click();
            await expect(notices).toContainText(
                'Не удалось сохранить направление: API пока нет.',
            );
            await page
                .getByRole('switch', { name: 'Отправлять события' })
                .click();
            await page
                .getByRole('checkbox', {
                    name: 'Резюме одобрено',
                    exact: true,
                })
                .check();
            await expect(
                notices.getByText(
                    'Не удалось сохранить направление: API пока нет.',
                    { exact: true },
                ),
            ).toHaveCount(0, { timeout: 6000 });
            await page
                .getByRole('button', { name: 'Сохранить направление' })
                .click();
            await expect(
                notices.getByText(
                    'Не удалось сохранить направление: API пока нет.',
                    {
                        exact: true,
                    },
                ),
            ).toHaveCount(1);
            await expect(
                page.getByLabel('Название', { exact: true }),
            ).toHaveValue('События CRM');
            await expect(
                page.getByRole('switch', { name: 'Отправлять события' }),
            ).toBeChecked();
            await page
                .getByRole('button', { name: 'Другие события', exact: true })
                .click();
            await expect(
                page.getByRole('checkbox', {
                    name: 'Город изменён',
                    exact: true,
                }),
            ).toBeVisible();
            expect(
                await page.evaluate(
                    () =>
                        document.documentElement.scrollWidth <=
                        window.innerWidth,
                ),
            ).toBe(true);
            expect(writes).toEqual([]);
            await page
                .getByRole('heading', { name: 'Новое направление' })
                .scrollIntoViewIfNeeded();
            await page.screenshot({
                path: info.outputPath('telegram-editor.png'),
                fullPage: true,
            });
        });
    }
}
