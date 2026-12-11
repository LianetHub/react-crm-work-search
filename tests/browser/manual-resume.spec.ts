import { apiPath } from '../support/api-path';
import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';
import { resumeExample } from '../support/contract-examples';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`manual resume creation / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            test.setTimeout(90000);
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            const bodies: unknown[] = [];
            let release!: () => void;
            const gate = new Promise<void>((resolve) => {
                release = resolve;
            });
            const errors: string[] = [];
            page.on('pageerror', (error) => errors.push(error.message));
            await page.route('**/api/v1/admin/resumes/**', async (route) => {
                if (
                    new URL(route.request().url()).pathname.endsWith(
                        '/statistics/',
                    )
                ) {
                    await route.fulfill({
                        status: 503,
                        json: {
                            detail: 'Statistics unavailable in this creation scenario',
                        },
                    });
                    return;
                }
                if (route.request().method() === 'GET') {
                    await route.fulfill({
                        json: {
                            count: 0,
                            results: [],
                            next: null,
                            previous: null,
                            current_page: 1,
                            total_pages: 1,
                            page_size: 20,
                            items_on_page: 0,
                        },
                    });
                    return;
                }
                expect(apiPath(route.request().url())).toBe(
                    '/api/v1/admin/resumes/',
                );
                expect(route.request().method()).toBe('POST');
                const body = route.request().postDataJSON();
                bodies.push(body);
                if (bodies.length === 1) {
                    await route.fulfill({
                        status: 400,
                        json: { full_name: ['Проверьте ФИО кандидата'] },
                    });
                    return;
                }
                await gate;
                const date = '2026-12-08T13:00:00Z';
                await route.fulfill({
                    status: 201,
                    json: {
                        ...resumeExample,
                        ...body,
                        id: 900001,
                        external_id: 'generated-by-test-server',
                        photo_url: null,
                        is_trash: false,
                        created_at: date,
                        filled_at: date,
                        bumped_at: date,
                        claimed_at: date,
                        accepted_at: date,
                    },
                });
            });
            await login(page);
            if (width < 1024) {
                await page
                    .getByRole('button', { name: 'Меню', exact: true })
                    .click();
            }
            await page
                .getByRole('link', { name: 'Добавить резюме', exact: true })
                .click();
            await expect(page.getByText('Здесь появится резюме')).toHaveCount(
                0,
            );
            const heading = page.getByRole('heading', {
                name: 'Добавить резюме',
                exact: true,
            });
            const linkTab = page.getByRole('radio', {
                name: 'По ссылке',
                exact: true,
            });
            const manualTab = page.getByRole('radio', {
                name: 'Вручную',
                exact: true,
            });
            const headerBox = await heading.boundingBox();
            const tabsBox = await linkTab.boundingBox();
            const headerElement = await heading.elementHandle();
            await expect(
                page.getByText('Ручная загрузка резюме', { exact: true }),
            ).toBeVisible();
            for (const mode of ['manual', 'link', 'manual']) {
                await (mode === 'manual' ? manualTab : linkTab).click();
                await expect(
                    page.getByText(
                        mode === 'manual'
                            ? 'Заполните данные вручную'
                            : 'Ручная загрузка резюме',
                        { exact: true },
                    ),
                ).toBeVisible();
                expect(await heading.boundingBox()).toEqual(headerBox);
                expect(await linkTab.boundingBox()).toEqual(tabsBox);
                expect(
                    await headerElement!.evaluate(
                        (element) => element.isConnected,
                    ),
                ).toBe(true);
            }
            await page.screenshot({
                path: info.outputPath('stable-header.png'),
                animations: 'disabled',
            });
            await page
                .getByRole('radio', { name: 'Вручную', exact: true })
                .click();
            const submit = page.getByRole('button', {
                name: 'Добавить резюме',
                exact: true,
            });
            await submit.click();
            await expect(
                page.getByText('Укажите ФИО', { exact: true }),
            ).toBeVisible();
            expect(bodies).toHaveLength(0);
            await page
                .getByRole('radio', { name: 'Robota.ua', exact: true })
                .click();
            await page
                .getByRole('textbox', { name: 'ФИО', exact: true })
                .fill('Олена Приклад');
            await page
                .getByRole('textbox', { name: 'Должность', exact: true })
                .fill('Менеджер');
            const phone = page.getByRole('textbox', {
                name: 'Телефон',
                exact: true,
            });
            await expect(phone).toHaveAttribute('required', '');
            await phone.fill('+380 50');
            await submit.click();
            await expect(
                page.getByText('Укажите полный номер с кодом страны'),
            ).toBeVisible();
            expect(bodies).toHaveLength(0);
            await phone.fill('');
            await phone.pressSequentially('380501234567');
            await expect(phone).toHaveValue('+380 50 123 45 67');
            await phone.evaluate((element: HTMLInputElement) =>
                element.setSelectionRange(8, 8),
            );
            await phone.press('Backspace');
            await expect(phone).toHaveValue('+380 51 234 56 7');
            await page
                .getByRole('textbox', { name: 'Телефон', exact: true })
                .fill('+12025550123');
            await expect(phone).toHaveValue('+1 202 555 0123');
            await expect(
                page.getByLabel('Возраст', { exact: true }),
            ).toHaveAttribute('type', 'number');
            await page.getByLabel('Возраст', { exact: true }).fill('-1');
            await submit.click();
            await expect(
                page.getByText('Укажите возраст целым неотрицательным числом'),
            ).toBeVisible();
            expect(bodies).toHaveLength(0);
            await page.getByLabel('Возраст', { exact: true }).fill('30');
            const hint = page.getByRole('button', {
                name: 'Подсказка: Желаемые места работы',
                exact: true,
            });
            await hint.click();
            await expect(page.getByRole('tooltip')).toContainText(
                'Города или районы, где кандидат готов работать',
            );
            await page.screenshot({
                path: info.outputPath('work-locations-hint.png'),
                fullPage: true,
                animations: 'disabled',
            });
            await hint.press('Escape');
            await expect(page.getByRole('tooltip')).toHaveCount(0);
            await page
                .getByLabel('Город проживания', { exact: true })
                .fill('Киев');
            await page
                .getByLabel('Желаемые места работы', { exact: true })
                .fill('Киев');
            await page
                .getByLabel('Опыт работы', { exact: true })
                .fill('Три года в продажах');
            await page
                .getByLabel('Образование', { exact: true })
                .fill('Высшее образование');
            await page
                .getByRole('radio', { name: 'По ссылке', exact: true })
                .click();
            await expect(page.getByRole('dialog')).toContainText(
                'Данные резюме ещё не сохранены',
            );
            await page
                .getByRole('button', { name: 'Остаться', exact: true })
                .click();
            await expect(
                page.getByRole('textbox', { name: 'ФИО', exact: true }),
            ).toHaveValue('Олена Приклад');
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.screenshot({
                path: info.outputPath('manual-form.png'),
                fullPage: true,
                animations: 'disabled',
            });
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
            await submit.click();
            await expect(
                page.getByText('Проверьте ФИО кандидата', { exact: true }),
            ).toBeVisible();
            await expect(
                page.getByRole('textbox', { name: 'ФИО', exact: true }),
            ).toHaveValue('Олена Приклад');
            await expect(submit).toBeEnabled();
            await page
                .getByRole('textbox', { name: 'ФИО', exact: true })
                .fill('Олена Приклад');
            await submit.click();
            await expect(submit).toHaveAttribute('aria-busy', 'true');
            await expect(
                page.getByRole('textbox', { name: 'Телефон', exact: true }),
            ).toBeDisabled();
            await expect.poll(() => bodies.length).toBe(2);
            expect(bodies[1]).toEqual({
                source: 'robota_ua',
                full_name: 'Олена Приклад',
                job_title: 'Менеджер',
                phone: '+12025550123',
                age: 30,
                residence_city: 'Киев',
                work_locations: 'Киев',
                work_experience: 'Три года в продажах',
                education: 'Высшее образование',
            });
            release();
            await expect(
                page.getByRole('region', { name: 'Уведомления действий' }),
            ).toContainText('Резюме добавлено');
            await expect(
                page.getByRole('textbox', { name: 'ФИО', exact: true }),
            ).toHaveValue('');
            await expect(
                page.getByLabel('Опыт работы', { exact: true }),
            ).toHaveValue('');
            await expect(submit).not.toHaveAttribute('aria-busy', 'true');
            await page
                .getByRole('button', {
                    name: 'Открыть добавленное резюме',
                    exact: true,
                })
                .click();
            await expect(page).toHaveURL(
                /\/admin\/resumes\/900001\?from=import/,
            );
            await expect(
                page.getByText('Олена Приклад', { exact: true }).first(),
            ).toBeVisible();
            expect(errors).toEqual([]);
        });
    }
}
