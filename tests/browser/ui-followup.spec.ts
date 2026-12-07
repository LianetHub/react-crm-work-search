import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'admin'),
  );
});

for (const width of [390, 1920])
  test(
    'statistics retains a complete snapshot while filters change ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 1080 });
      await page.goto('/admin/statistics');
      const section = page.locator('[data-statistics]'),
        metrics = section.locator('article strong');
      await expect(metrics.first()).not.toBeEmpty();
      const values = await metrics.allTextContents();
      const captions = section.locator(
        width < 1024 ? '[class*=periodNote]' : '[class*=table] > p',
      );
      const caption = (await captions.textContent())!;
      const box = await metrics.first().boundingBox();
      await page.evaluate(async () => {
        const p = '/src/app/runtime.ts';
        const { runtime } = await import(/* @vite-ignore */ p);
        runtime.mock.setScenario('statistics.read', 'loading');
      });
      await page.getByRole('button', { name: '7 дней', exact: true }).click();
      await page.getByRole('button', { name: 'Work.ua', exact: true }).click();
      await expect(section).toHaveAttribute('aria-busy', 'true');
      await expect(section.getByLabel('Загрузка статистики')).toHaveCount(0);
      await expect(metrics).toHaveText(values);
      await expect(captions).toHaveText(caption);
      expect((await metrics.first().boundingBox())!.y).toBe(box!.y);
      const source =
        width < 1024
          ? page.getByRole('heading', { name: 'Robota.ua', exact: true })
          : page.getByRole('rowheader', { name: 'Robota.ua', exact: true });
      await expect(source).toBeVisible();
      await page.getByRole('button', { name: '30 дней', exact: true }).click();
      await page.evaluate(async () => {
        const p = '/src/app/runtime.ts';
        const { runtime } = await import(/* @vite-ignore */ p);
        runtime.mock.release('statistics.read');
      });
      await expect(section).not.toHaveAttribute('aria-busy', 'true');
      await expect(captions).toContainText('720 ч');
      await expect(source).toHaveCount(0);
      await expect(page).toHaveURL(/source=work&period=30/);
    },
  );

for (const theme of ['light', 'dark'])
  test(
    'city modal has horizontal actions, close button and muted placeholders ' +
      theme,
    async ({ page }) => {
      await page.addInitScript(
        (theme) => localStorage.setItem('crm-theme', theme),
        theme,
      );
      await page.goto('/admin/autoload');
      for (const width of [360, 390, 1920]) {
        await page.setViewportSize({ width, height: 1080 });
        const field = page.getByLabel('Город', { exact: true });
        await expect(field).toBeVisible();
        const colors = await field.evaluate((el) => ({
          text: getComputedStyle(el).color,
          placeholder: getComputedStyle(el, '::placeholder').color,
        }));
        expect(colors.placeholder).not.toBe(colors.text);
        const trigger = page
          .locator('article')
          .filter({
            has: page.getByRole('heading', { name: 'Киев', exact: true }),
          })
          .getByRole('button', { name: 'Удалить город' });
        await trigger.click();
        const dialog = page.getByRole('dialog'),
          remove = dialog.getByRole('button', {
            name: 'Удалить город',
            exact: true,
          }),
          keep = dialog.getByRole('button', { name: 'Оставить город' });
        const a = (await remove.boundingBox())!,
          b = (await keep.boundingBox())!;
        expect(a.y).toBe(b.y);
        expect(a.x + a.width).toBeLessThan(b.x);
        expect(
          await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
        ).toBe(true);
        for (const button of [remove, keep])
          expect(
            await button.evaluate((el) => el.scrollWidth <= el.clientWidth),
          ).toBe(true);
        await dialog.getByRole('button', { name: 'Закрыть окно' }).click();
        await expect(dialog).toHaveCount(0);
        await expect(trigger).toBeFocused();
      }
      await page
        .locator('article')
        .filter({
          has: page.getByRole('heading', { name: 'Киев', exact: true }),
        })
        .getByRole('button', { name: 'Удалить город' })
        .click();
      await page.evaluate(async () => {
        const p = '/src/app/runtime.ts';
        const { runtime } = await import(/* @vite-ignore */ p);
        runtime.mock.setScenario('cities.remove', 'loading');
      });
      const dialog = page.getByRole('dialog');
      await dialog
        .getByRole('button', { name: 'Удалить город', exact: true })
        .click();
      await expect(
        dialog.getByRole('button', { name: 'Закрыть окно' }),
      ).toBeDisabled();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeVisible();
      await page.evaluate(async () => {
        const p = '/src/app/runtime.ts';
        const { runtime } = await import(/* @vite-ignore */ p);
        runtime.mock.release('cities.remove');
      });
      await expect(dialog).toHaveCount(0);
    },
  );

test('refresh arrow completes a turn, restarts on click and respects reduced motion', async ({
  page,
}) => {
  await page.goto('/admin/autoload');
  const reset = page.getByRole('button', { name: 'Сбросить изменения' });
  await expect(reset).toBeEnabled();
  const animation = await reset.evaluate(async (el) => {
    const button = el as HTMLButtonElement,
      icon = el.querySelector('[data-refresh-icon]')!.parentElement!;
    button.click();
    const first = icon.getAnimations()[0];
    const frames = (first.effect as KeyframeEffect).getKeyframes();
    await new Promise((resolve) => setTimeout(resolve, 80));
    const middle = getComputedStyle(icon).transform;
    button.click();
    const restarted = icon.getAnimations();
    await restarted[0].finished;
    return {
      frames: frames.map((frame) => frame.transform),
      middle,
      count: restarted.length,
      replaced: first !== restarted[0],
      end: getComputedStyle(icon).transform,
    };
  });
  expect(animation.frames).toEqual(['rotate(0deg)', 'rotate(360deg)']);
  expect(animation.middle).not.toBe('none');
  expect(animation.count).toBe(1);
  expect(animation.replaced).toBe(true);
  expect(animation.end).toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(
    await reset.evaluate((el) => {
      (el as HTMLButtonElement).click();
      return el
        .querySelector('[data-refresh-icon]')!
        .parentElement!.getAnimations().length;
    }),
  ).toBe(0);
});
