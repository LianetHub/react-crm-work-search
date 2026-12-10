import { test, expect } from '@playwright/test';

import { login } from '../support/live-session';

test.beforeEach(async ({ page }) => {
    await login(page, 'admin');
});

test('activity filter grows with its label and popovers follow wrapped triggers', async ({
    page,
}) => {
    await page.setViewportSize({ width: 1280, height: 992 });
    await page.goto('/admin/activity');
    const action = page.getByRole('button', {
        name: 'Все действия',
        exact: true,
    });
    const short = (await action.boundingBox())!.width;
    await action.click();
    await page
        .getByRole('option', { name: 'Резюме добавлено вручную', exact: true })
        .click();
    const long = page.getByRole('button', {
        name: 'Резюме добавлено вручную',
        exact: true,
    });
    await expect(long).toBeVisible();
    expect((await long.boundingBox())!.width).toBeGreaterThan(short);
    expect(
        await long.evaluate(
            (el) =>
                el.scrollWidth <= el.clientWidth &&
                el.scrollHeight <= el.clientHeight,
        ),
    ).toBe(true);
    await page.getByRole('button', { name: 'Выбрать период' }).click();
    const calendar = page.getByRole('dialog', { name: 'Выбор периода' }),
        trigger = page.getByRole('button', { name: 'Выбрать период' });
    for (const width of [1024, 1920, 1280]) {
        await page.setViewportSize({ width, height: 992 });
        await expect
            .poll(async () => {
                const a = (await trigger.boundingBox())!,
                    b = (await calendar.boundingBox())!;
                return Math.abs(b.y - a.y - a.height - 8);
            })
            .toBeLessThan(2);
        const box = (await calendar.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await long.click();
    const menu = page.getByRole('listbox', { name: 'Тип действия' });
    await expect
        .poll(async () => {
            const a = (await long.boundingBox())!,
                b = (await menu.boundingBox())!;
            return Math.abs(b.y - a.y - a.height - 8);
        })
        .toBeLessThan(2);
});

for (const theme of ['light', 'dark'])
    test(
        'long labels wrap without clipping or overlapping in ' + theme,
        async ({ page }) => {
            test.setTimeout(90000);
            await page.addInitScript(
                (theme) => localStorage.setItem('crm-theme', theme),
                theme,
            );
            const name = 'Резюме получено из источника и добавлено';
            await page.goto('/admin/activity?event=resume.imported');
            await expect(
                page.getByRole('button', { name, exact: true }),
            ).toBeVisible({ timeout: 30000 });
            for (const width of [360, 390, 768, 1024, 1280, 1920]) {
                await page.setViewportSize({ width, height: 992 });
                await page.evaluate(
                    () =>
                        new Promise((resolve) =>
                            requestAnimationFrame(() =>
                                requestAnimationFrame(resolve),
                            ),
                        ),
                );
                const errors = await page
                    .locator('[data-activity] button')
                    .evaluateAll((elements) =>
                        elements
                            .filter((el) => el.getClientRects().length)
                            .flatMap((el) =>
                                el.scrollWidth > el.clientWidth + 1 ||
                                el.scrollHeight > el.clientHeight + 1
                                    ? [el.textContent]
                                    : [],
                            ),
                    );
                expect(errors).toEqual([]);
                expect(
                    await page.evaluate(
                        () => document.documentElement.scrollWidth,
                    ),
                ).toBeLessThanOrEqual(width);
                const boxes = await page
                    .locator(
                        '[data-activity] button[aria-haspopup], [data-activity] button[aria-pressed]',
                    )
                    .evaluateAll((elements) =>
                        elements.map((el) => {
                            const r = el.getBoundingClientRect();
                            return {
                                x: r.x,
                                y: r.y,
                                right: r.right,
                                bottom: r.bottom,
                            };
                        }),
                    );
                for (let i = 0; i < boxes.length; i++)
                    for (let j = i + 1; j < boxes.length; j++) {
                        const a = boxes[i],
                            b = boxes[j];
                        expect(
                            Math.min(a.right, b.right) <= Math.max(a.x, b.x) ||
                                Math.min(a.bottom, b.bottom) <=
                                    Math.max(a.y, b.y),
                        ).toBe(true);
                    }
            }
        },
    );
