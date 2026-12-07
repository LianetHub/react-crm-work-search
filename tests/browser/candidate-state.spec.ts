import { expect, test } from '@playwright/test';

test('a failed note read does not block saving status or overwrite the unknown note', async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('crm-demo-session', 'client'),
  );
  await page.goto('/__dev/candidate-card');
  await page
    .getByLabel('candidates.note', { exact: true })
    .selectOption('error');
  await page.getByRole('link', { name: 'Открыть карточку' }).click();
  await expect(
    page.getByRole('textbox', { name: 'Текст заметки' }),
  ).toBeDisabled();
  await page.evaluate(async () => {
    const path = '/src/app/runtime.ts';
    const { runtime } = await import(/* @vite-ignore */ path);
    document.documentElement.dataset.noteWrites = '0';
    runtime.services.candidates.setNote = async () => {
      document.documentElement.dataset.noteWrites = '1';
      throw new Error('Unknown note must not be overwritten');
    };
  });
  await page
    .getByRole('combobox', { name: 'Текущий статус', exact: true })
    .click();
  await page.getByRole('option', { name: 'Проверка', exact: true }).click();
  await page
    .getByRole('button', { name: 'Сохранить состояние', exact: true })
    .click();
  await expect(
    page.getByText('Состояние кандидата сохранено', { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.dataset.noteWrites),
  ).toBe('0');
  expect(
    await page.evaluate(async () => {
      const path = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ path);
      return runtime.services.candidates.status(18);
    }),
  ).toEqual({ kind: 'ok', data: 'screening' });
});

for (const view of ['preview', 'card', 'carousel']) {
  test(`${view} saves a status without requiring or writing a note`, async ({
    page,
  }) => {
    await page.addInitScript(() =>
      sessionStorage.setItem('crm-demo-session', 'client'),
    );
    await page.goto(
      view === 'card'
        ? '/app/candidates/3'
        : `/app/candidates?selected=3${view === 'carousel' ? '&view=carousel' : ''}`,
    );
    const status = page.getByRole('combobox', {
      name:
        view === 'preview'
          ? 'Статус'
          : view === 'card'
            ? 'Текущий статус'
            : 'Изменить статус',
      exact: true,
    });
    await expect(status).toBeEnabled();
    await page.evaluate(async () => {
      const path = '/src/app/runtime.ts';
      const { runtime } = await import(/* @vite-ignore */ path);
      const setStatus = runtime.services.candidates.setStatus;
      const setNote = runtime.services.candidates.setNote;
      document.documentElement.dataset.statusWrites = '0';
      document.documentElement.dataset.noteWrites = '0';
      runtime.services.candidates.setStatus = async (
        id: number,
        status: string,
      ) => {
        document.documentElement.dataset.statusWrites = String(
          Number(document.documentElement.dataset.statusWrites) + 1,
        );
        return setStatus(id, status);
      };
      runtime.services.candidates.setNote = async (
        id: number,
        text: string,
      ) => {
        document.documentElement.dataset.noteWrites = String(
          Number(document.documentElement.dataset.noteWrites) + 1,
        );
        return setNote(id, text);
      };
    });
    await status.click();
    await page.getByRole('option', { name: 'Перезвон', exact: true }).click();
    expect(
      await page.evaluate(() => document.documentElement.dataset.statusWrites),
    ).toBe('0');
    await page
      .getByRole('button', {
        name:
          view === 'preview'
            ? 'Сохранить'
            : view === 'card'
              ? 'Сохранить состояние'
              : 'Сохранить и продолжить',
        exact: true,
      })
      .click();
    await expect(
      page.getByText('Состояние кандидата сохранено', { exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.dataset.noteWrites),
    ).toBe('0');
    expect(
      await page.evaluate(async () => {
        const path = '/src/app/runtime.ts';
        const { runtime } = await import(/* @vite-ignore */ path);
        return runtime.services.candidates.status(3);
      }),
    ).toEqual({ kind: 'ok', data: 'callback' });
    if (view === 'carousel')
      await expect(page).not.toHaveURL(/selected=3(?:&|$)/);
  });
}
