import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'])
  for (const width of [390, 1920]) {
    test(`subscription badges fit content and styles follow classes ${theme} ${width}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1080 });
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      await page.goto('/__dev/subscriptions-fixture?state=history');
      await expect(
        page.getByRole('heading', { name: 'Мои подписки', exact: true }),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const labels =
        width === 390
          ? ['Подписка закончилась']
          : ['Подписка закончилась', 'Доступ к базе сохранён'];
      for (const label of labels) {
        const badge = page.getByText(label, { exact: true });
        await expect(badge).toBeVisible();
        const sizing = await badge.evaluate((el) => {
          const text = document.createRange();
          text.selectNodeContents(el);
          const s = getComputedStyle(el);
          return {
            actual: el.getBoundingClientRect().width,
            content:
              text.getBoundingClientRect().width +
              parseFloat(s.paddingLeft) +
              parseFloat(s.paddingRight) +
              parseFloat(s.borderLeftWidth) +
              parseFloat(s.borderRightWidth),
          };
        });
        expect(Math.abs(sizing.actual - sizing.content)).toBeLessThan(1);
      }
      const result = await page
        .locator('[class*="headingText"]')
        .evaluate((element) => {
          const read = (el: Element) => {
            const s = getComputedStyle(el);
            return [s.fontSize, s.lineHeight, s.color, s.margin].join('|');
          };
          const original = read(element),
            replacement = document.createElement('div');
          replacement.className = element.className;
          replacement.textContent = element.textContent;
          element.replaceWith(replacement);
          const after = read(replacement);
          replacement.replaceWith(element);
          return { original, after };
        });
      expect(result.after).toBe(result.original);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    });
  }
