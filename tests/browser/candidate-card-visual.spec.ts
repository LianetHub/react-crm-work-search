import { expect, test } from '@playwright/test';
for (const theme of ['light', 'dark'])
  test(`@visual full candidate card mobile ${theme}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(
      (theme) => localStorage.setItem('crm-theme', theme),
      theme,
    );
    for (const state of [
      'ready',
      'loading',
      'error',
      'nophone',
      'saving',
      'saveerror',
      'success',
      'unsaved',
      'messenger',
      'clear',
    ]) {
      await page.goto('/__dev/candidate-card-fixture?state=' + state);
      await expect(
        page.getByRole('heading', { name: 'Карточка кандидата', exact: true }),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      if (['unsaved', 'clear'].includes(state))
        await page
          .getByRole('dialog')
          .evaluate((el) => (el as HTMLElement).blur());
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(390);
      if (state === 'ready') {
        expect(await page.getByRole('article').boundingBox()).toMatchObject({
          x: 16,
          y: 262,
          width: 358,
          height: 782,
        });
        expect(
          await page
            .getByRole('complementary', { name: 'Работа с кандидатом' })
            .boundingBox(),
        ).toMatchObject({ x: 16, y: 1060, width: 358, height: 443 });
        expect(
          (await page
            .getByRole('textbox', { name: 'Текст заметки' })
            .boundingBox())!.height,
        ).toBe(100);
      }
      await page.screenshot({
        path: info.outputPath(`mobile-${state}-${theme}.png`),
        animations: 'disabled',
        fullPage: !['unsaved', 'clear'].includes(state),
      });
    }
  });
for (const theme of ['light', 'dark'])
  test(`@visual full candidate card desktop ${theme}`, async ({
    page,
  }, info) => {
    await page.addInitScript(
      (theme) => localStorage.setItem('crm-theme', theme),
      theme,
    );
    for (const state of [
      'ready',
      'loading',
      'error',
      'nophone',
      'saving',
      'saveerror',
      'success',
      'unsaved',
      'messenger',
    ]) {
      await page.goto('/__dev/candidate-card-fixture?state=' + state);
      await expect(
        page.getByRole('heading', { name: 'Карточка кандидата', exact: true }),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      if (state === 'unsaved')
        await page
          .getByRole('dialog')
          .evaluate((el) => (el as HTMLElement).blur());
      await page.screenshot({
        path: info.outputPath(`desktop-${state}-${theme}.png`),
        animations: 'disabled',
      });
      if (state === 'ready') {
        expect(await page.getByRole('article').boundingBox()).toMatchObject({
          x: 294,
          y: 250,
          width: 760,
          height: 615,
        });
        expect(
          await page
            .getByRole('complementary', { name: 'Работа с кандидатом' })
            .boundingBox(),
        ).toMatchObject({ x: 1074, y: 250, width: 488, height: 615 });
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(1586);
    }
  });

for (const theme of ['light', 'dark'])
  test(`@visual card collapsed sidebar and resized note ${theme}`, async ({
    page,
  }, info) => {
    await page.addInitScript(
      (theme) => localStorage.setItem('crm-theme', theme),
      theme,
    );
    await page.goto('/__dev/candidate-card-fixture');
    await page
      .getByRole('button', { name: 'Свернуть меню', exact: true })
      .click();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.getByRole('article').boundingBox()).toMatchObject({
      x: 104,
      y: 250,
      width: 950,
      height: 615,
    });
    expect(
      await page
        .getByRole('complementary', { name: 'Работа с кандидатом' })
        .boundingBox(),
    ).toMatchObject({ x: 1074, y: 250, width: 488, height: 615 });
    await page.screenshot({
      path: info.outputPath(`desktop-collapsed-${theme}.png`),
      animations: 'disabled',
    });
    await page
      .getByRole('button', { name: 'Развернуть меню', exact: true })
      .click();
    const note = page.getByRole('textbox', { name: 'Текст заметки' });
    await note.fill(
      'Созвонились с кандидатом.\nГотов обсудить условия и график работы.\nДоговорились о повторном звонке завтра после 14:00.',
    );
    const handle = page.getByRole('button', {
      name: 'Изменить высоту заметки',
    });
    const box = (await handle.boundingBox())!;
    const before = (await note.boundingBox())!.height;
    await page.mouse.move(box.x + 10, box.y + 10);
    await page.mouse.down();
    await page.mouse.move(box.x + 10, box.y + 10 + 176 - before);
    await page.mouse.up();
    expect((await note.boundingBox())!.height).toBe(176);
    await page.screenshot({
      path: info.outputPath(`desktop-resized-${theme}.png`),
      animations: 'disabled',
    });
  });
