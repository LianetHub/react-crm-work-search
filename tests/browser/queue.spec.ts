import { expect, test } from '@playwright/test';
import { login } from '../support/live-session';
import { resumeExample } from '../support/contract-examples';

for (const theme of ['light', 'dark']) {
  for (const width of [390, 1440]) {
    test(`queue rows and pagination / ${theme} / ${width}`, async ({
      page,
    }, info) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      const liveRequests: string[] = [];
      page.on('request', (request) => {
        const url = new URL(request.url());
        if (
          url.pathname === '/api/v1/admin/resumes/' &&
          request.method() === 'GET'
        ) {
          liveRequests.push(url.searchParams.get('page_size') ?? '');
        }
      });
      await login(page, 'admin');
      await expect.poll(() => liveRequests, { timeout: 45000 }).toContain('20');
      await expect(page.locator('[data-queue-row]').first()).toBeAttached({
        timeout: 45000,
      });

      // Deterministic two-page boundary and both sources, confined to this test.
      const records = Array.from({ length: 21 }, (_, index) => ({
        ...resumeExample,
        id: 900000 + index,
        full_name: `Тестовое резюме ${index + 1}`,
        source: index % 2 === 0 ? 'work_ua' : 'robota_ua',
        phone: null,
        photo_url: null,
        accepted_at: null,
        is_trash: false,
      }));
      await page.route('**/api/v1/admin/resumes/?*', async (route) => {
        expect(route.request().method()).toBe('GET');
        const url = new URL(route.request().url());
        expect(url.searchParams.get('page_size')).toBe('20');
        const currentPage = Number(url.searchParams.get('page') ?? 1);
        const results = records.slice((currentPage - 1) * 20, currentPage * 20);
        await route.fulfill({
          json: {
            count: records.length,
            results,
            current_page: currentPage,
            total_pages: 2,
            page_size: 20,
            items_on_page: results.length,
            next:
              currentPage === 1
                ? `${url.origin}${url.pathname}?page=2&page_size=20`
                : null,
            previous:
              currentPage === 2
                ? `${url.origin}${url.pathname}?page=1&page_size=20`
                : null,
          },
        });
      });
      await page.goto('/admin/resumes');
      const rows = page.locator(
        width < 1024 ? '[data-queue-mobile-row]' : '[data-queue-row]',
      );
      await expect(rows).toHaveCount(20);
      await expect(rows.first()).toContainText('Work.ua');
      await expect(rows.nth(1)).toContainText('Robota.ua');
      await expect(
        page.getByText('Открыть и обработать', { exact: true }),
      ).toHaveCount(0);
      if (width >= 1024) {
        await expect(page.getByRole('columnheader')).toHaveText([
          'Резюме',
          'Город / возраст',
          'Поступило',
          'Источник',
        ]);
      }
      await expect(
        page
          .getByText('1–20 из 21 резюме', { exact: true })
          .filter({ visible: true }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      await page.screenshot({
        path: info.outputPath('queue.png'),
        fullPage: true,
      });
      const firstId = await rows
        .first()
        .getAttribute(
          width < 1024 ? 'data-queue-mobile-row' : 'data-queue-row',
        );
      if (width < 1024) {
        await rows.first().getByText('Work.ua', { exact: false }).click();
      } else {
        await rows.first().getByRole('cell').last().click();
      }
      await expect(page).toHaveURL(new RegExp(`/admin/resumes/${firstId}\\?`));
      await expect(
        page.getByRole('heading', { name: 'Модерация резюме', exact: true }),
      ).toBeVisible();
      await page.goBack();
      await expect(rows).toHaveCount(20);
      await page
        .getByRole('button', { name: 'Следующие', exact: true })
        .click();
      await expect(page).toHaveURL(/page=2/);
      await expect(rows).toHaveCount(1);
      await expect(
        page
          .getByText('21–21 из 21 резюме', { exact: true })
          .filter({ visible: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Следующие', exact: true }),
      ).toBeDisabled();
      const lastLink =
        width < 1024 ? rows.first() : rows.first().getByRole('link');
      await lastLink.focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/\/admin\/resumes\/900020\?.*page=2/);
      await expect(
        page.getByRole('heading', { name: 'Модерация резюме', exact: true }),
      ).toBeVisible();
      await page.goBack();
      await expect(rows).toHaveCount(1);
      await page
        .getByRole('button', { name: 'Предыдущие', exact: true })
        .click();
      await expect(rows).toHaveCount(20);
      await expect(page).not.toHaveURL(/page=2/);
    });
  }
}
