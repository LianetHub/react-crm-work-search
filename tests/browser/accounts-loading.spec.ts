import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';
import type { AccountQuery } from '../../src/shared/api/contracts';

for (const theme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
        test(`account tabs keep their layout / ${theme} / ${width}`, async ({
            page,
        }, info) => {
            test.setTimeout(90000);
            await page.setViewportSize({ width, height: 900 });
            await page.addInitScript(
                (theme) => localStorage.setItem('crm-theme', theme),
                theme,
            );
            await login(page, 'admin');
            await page.goto('/admin/accounts');
            const message = page.getByText(
                'Список аккаунтов пока недоступен. Попробуйте позже.',
                { exact: true },
            );
            await expect(message).toBeVisible();
            const original = await message.boundingBox();
            // Capture even a skeleton that mounts and disappears between two frames.
            await page.evaluate(() => {
                const probe = document.createElement('div');
                probe.id = 'account-loading-probe';
                probe.dataset.count = '0';
                probe.hidden = true;
                document.body.append(probe);
                const selector = '[aria-label="Загрузка аккаунтов"]';
                new MutationObserver((changes) => {
                    for (const change of changes) {
                        for (const node of change.addedNodes) {
                            if (
                                node instanceof Element &&
                                (node.matches(selector) ||
                                    node.querySelector(selector))
                            ) {
                                probe.dataset.count = String(
                                    Number(probe.dataset.count) + 1,
                                );
                            }
                        }
                    }
                }).observe(document.querySelector('[data-accounts]')!, {
                    childList: true,
                    subtree: true,
                });
            });
            for (const label of [
                'Администраторы',
                'Пользователи',
                width < 1024 ? 'Все' : 'Все аккаунты',
            ]) {
                const tab = page.getByRole('button', {
                    name: label,
                    exact: true,
                });
                await tab.click();
                await expect(tab).toHaveAttribute('aria-pressed', 'true');
                await expect(message).toBeVisible();
                expect(await message.boundingBox()).toEqual(original);
            }
            await expect(
                page.locator('#account-loading-probe'),
            ).toHaveAttribute('data-count', '0');
            await expect(
                page.getByRole('button', {
                    name: 'Повторить загрузку',
                    exact: true,
                }),
            ).toBeVisible();
            await page.screenshot({
                path: info.outputPath('accounts-tabs.png'),
                fullPage: true,
            });
        });
    }
}

test('account rows and page labels stay together while a new selection loads', async ({
    page,
}) => {
    test.setTimeout(90000);
    let runtimeModuleUrl: string | undefined;
    page.on('request', (request) => {
        if (new URL(request.url()).pathname === '/src/app/runtime.ts') {
            runtimeModuleUrl = request.url();
        }
    });
    await login(page, 'admin');
    await page.goto('/admin/accounts');
    await expect(
        page.getByRole('button', { name: 'Повторить загрузку', exact: true }),
    ).toBeVisible();
    // Future real-API responses are controlled only inside this test browser.
    await page.evaluate(async (modulePath) => {
        if (!modulePath) throw new Error('Runtime module was not loaded');
        const { runtime } = await import(modulePath);
        runtime.services.accounts.list = async (query: AccountQuery) => {
            if (query.role === 'admin') {
                await new Promise<void>((resolve) =>
                    window.addEventListener(
                        'test:accounts-loaded',
                        () => resolve(),
                        {
                            once: true,
                        },
                    ),
                );
            }
            return {
                kind: 'ok',
                data: {
                    items: Array.from({ length: 4 }, (_, index) => ({
                        id: `${query.role ?? 'client'}-${query.page}-${index}`,
                        username: `test_${query.role ?? 'client'}_${query.page}_${index}`,
                        displayName: `${query.role === 'admin' ? 'Администратор' : 'Пользователь'} ${query.page}-${index}`,
                        role: query.role ?? 'client',
                        createdAt: '2026-12-08T12:00:00Z',
                        lastActiveAt: null,
                    })),
                    count: 8,
                    page: query.page,
                    pageSize: 4,
                    totalPages: 2,
                },
            };
        };
    }, runtimeModuleUrl);
    await page
        .getByRole('button', { name: 'Повторить загрузку', exact: true })
        .click();
    const oldRow = page.getByRole('rowheader', {
        name: 'Пользователь 1-0, test_client_1_0',
        exact: true,
    });
    await expect(oldRow).toBeVisible();
    await page
        .getByRole('button', { name: 'Администраторы', exact: true })
        .click();
    await expect(page.locator('[data-accounts]')).toHaveAttribute(
        'aria-busy',
        'true',
    );
    await expect(oldRow).toBeVisible();
    await expect(
        page.getByLabel('Загрузка аккаунтов', { exact: true }),
    ).toHaveCount(0);
    await expect(
        page.getByRole('button', { name: 'Следующие', exact: true }),
    ).toBeDisabled();
    await page.evaluate(() =>
        window.dispatchEvent(new Event('test:accounts-loaded')),
    );
    await expect(
        page.getByRole('rowheader', {
            name: 'Администратор 1-0, test_admin_1_0',
            exact: true,
        }),
    ).toBeVisible();
    await expect(oldRow).toHaveCount(0);
    await page.getByRole('button', { name: 'Следующие', exact: true }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.locator('[data-accounts]')).toHaveAttribute(
        'aria-busy',
        'true',
    );
    await expect(
        page.getByText('1–4 из 8 аккаунтов', { exact: true }),
    ).toBeVisible();
    await page.evaluate(() =>
        window.dispatchEvent(new Event('test:accounts-loaded')),
    );
    await expect(
        page.getByText('5–8 из 8 аккаунтов', { exact: true }),
    ).toBeVisible();
    await expect(
        page.getByRole('rowheader', {
            name: 'Администратор 2-0, test_admin_2_0',
            exact: true,
        }),
    ).toBeVisible();
    await expect(page.locator('[data-accounts]')).not.toHaveAttribute(
        'aria-busy',
    );
});
