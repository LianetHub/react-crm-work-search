import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';
import spec from '../../scripts/contracts/openapi.json' with { type: 'json' };

const operation = spec.paths['/api/v1/admin/audit-logs/'].get;
const example =
    operation.responses['200'].content['application/json'].examples
        .АдминистраторОдобрилРезюме.value;
const eventParameter = operation.parameters.find(
    (parameter) => parameter.name === 'event',
)!;
const events = eventParameter.schema.enum!;

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`audit contract filters / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(
                (value) => localStorage.setItem('crm-theme', value),
                theme,
            );
            const requests: Record<string, string>[] = [];
            const errors: string[] = [];
            page.on('pageerror', (error) => errors.push(error.message));
            let failNext = false;
            await page.route('**/api/v1/admin/audit-logs/**', async (route) => {
                expect(route.request().method()).toBe('GET');
                const query = Object.fromEntries(
                    new URL(route.request().url()).searchParams,
                );
                expect(query).not.toHaveProperty('system');
                expect(query).not.toHaveProperty('username');
                if (query.event) expect(events).toContain(query.event);
                requests.push(query);
                if (failNext) {
                    failNext = false;
                    await route.fulfill({
                        status: 500,
                        json: { detail: 'Ошибка сервера' },
                    });
                    return;
                }
                await route.fulfill({
                    json: {
                        ...example,
                        page_size: 6,
                        results: [
                            {
                                ...example.results[0],
                                event: query.event ?? 'city.updated',
                                object_type: query.event?.startsWith('resume.')
                                    ? 'resume'
                                    : 'city',
                            },
                        ],
                    },
                });
            });
            await login(page);
            if (width < 1024)
                await page
                    .getByRole('button', { name: 'Меню', exact: true })
                    .click();
            await page
                .getByRole('link', { name: 'История действий', exact: true })
                .click();
            const section = page.locator('[data-activity]');
            await expect(
                section.getByText('operator', { exact: true }),
            ).toBeVisible();
            await expect(
                section.getByText('Город изменён', { exact: true }),
            ).toBeVisible();
            await expect(
                section.getByRole('button', {
                    name: 'Все сотрудники',
                    exact: true,
                }),
            ).toHaveCount(0);
            await expect(
                section.getByText('Последняя активность', { exact: true }),
            ).toHaveCount(0);
            await expect(
                section.getByText('Журнал недоступен', { exact: true }),
            ).toHaveCount(0);
            await page
                .getByRole('button', { name: 'Все действия', exact: true })
                .click();
            const listbox = page.getByRole('listbox', { name: 'Тип действия' });
            await expect(listbox.getByRole('option')).toHaveCount(
                events.length + 1,
            );
            expect(
                await listbox
                    .getByRole('option')
                    .first()
                    .evaluate((element) =>
                        parseFloat(getComputedStyle(element).fontSize),
                    ),
            ).toBeGreaterThanOrEqual(16);
            await page.screenshot({
                path: info.outputPath('event-menu.png'),
                fullPage: true,
                animations: 'disabled',
            });
            const labels = await listbox.getByRole('option').allTextContents();
            for (const [index, event] of events.entries()) {
                if (index > 0)
                    await section
                        .getByRole('button', {
                            name: labels[index],
                            exact: true,
                        })
                        .click();
                await listbox
                    .getByRole('option')
                    .nth(index + 1)
                    .click();
                await expect.poll(() => requests.at(-1)?.event).toBe(event);
                await expect(
                    section.getByText('operator', { exact: true }),
                ).toBeVisible();
                await expect(
                    section.getByText('Журнал недоступен', { exact: true }),
                ).toHaveCount(0);
            }
            await section
                .getByRole('button', { name: labels.at(-1)!, exact: true })
                .click();
            failNext = true;
            await listbox
                .getByRole('option', { name: 'Все действия', exact: true })
                .click();
            await expect(
                section.getByText('Не удалось загрузить журнал', {
                    exact: true,
                }),
            ).toBeVisible();
            await section
                .getByRole('button', {
                    name: 'Повторить загрузку',
                    exact: true,
                })
                .click();
            await expect(
                section.getByText('operator', { exact: true }),
            ).toBeVisible();
            expect(requests.at(-1)?.event).toBeUndefined();
            await page.screenshot({
                path: info.outputPath('activity.png'),
                fullPage: true,
                animations: 'disabled',
            });
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            ).toBe(true);
            expect(errors).toEqual([]);
        });
    }
}
