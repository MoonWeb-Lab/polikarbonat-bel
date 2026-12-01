import { expect, test } from '@playwright/test';

test.describe('поликарбонат.бел E2E verification', () => {
  test('home page renders cleanly with zero console errors and loaded hero image', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const heroImg = page.locator('img').first();
    await expect(heroImg).toBeVisible();
    const naturalWidth = await heroImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test('navigation, variant price switching, and installment calculator sync', async ({ page }) => {
    await page.goto('/teplicy');
    await expect(page.getByRole('heading', { level: 1, name: /Теплицы из поликарбоната/i })).toBeVisible();

    const firstCard = page.locator('article').first();
    await expect(firstCard).toContainText('600 руб.');

    await firstCard.getByRole('radio', { name: '6 м' }).click();
    await expect(firstCard).toContainText('760 руб.');
    await expect(firstCard).toContainText('380 руб.');

    await firstCard.getByRole('button', { name: /Рассрочка 0%/i }).click();
    const calcSection = page.locator('#rassrochka');
    await expect(calcSection).toContainText('760 руб.');
    await expect(calcSection).toContainText('380 руб.');
    await expect(calcSection).toContainText('190 руб.');
  });

  test('lead modal validates Belarus phone and submits successfully', async ({ page }) => {
    await page.goto('/polikarbonat');
    const firstCard = page.locator('article').first();
    await firstCard.getByRole('button', { name: 'Заказать' }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await dialog.getByLabel(/Телефон для связи/i).fill('123');
    await dialog.getByRole('button', { name: 'Оставить заявку' }).click();
    await expect(dialog.getByText(/Введите номер в формате/i)).toBeVisible();

    await dialog.getByLabel('Ваше имя').fill('Николай');
    await dialog.getByLabel(/Телефон для связи/i).fill('+375298466565');
    await dialog.getByRole('button', { name: 'Оставить заявку' }).click();

    await expect(dialog.getByText('Заявка принята')).toBeVisible();
    await dialog.getByRole('button', { name: 'Вернуться на сайт' }).click();
    await expect(dialog).toBeHidden();
  });

  test('all category routes and 404 fallback work properly', async ({ page }) => {
    for (const route of ['/karkasy', '/monolit', '/besedki', '/komplektuyushchie', '/rassrochka']) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }
    await page.goto('/non-existent-page');
    await expect(page.getByText('Страница не найдена')).toBeVisible();
  });

  test('admin price editor authenticates, saves, and restores price', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Run admin mutation test once');

    await page.goto('/admin');
    await page.getByLabel('Пароль доступа').fill('0000');
    await page.getByRole('button', { name: 'Войти' }).click();
    await expect(page.getByText(/Неверный пароль/i)).toBeVisible();

    await page.getByLabel('Пароль доступа').fill('2026');
    await page.getByRole('button', { name: 'Войти' }).click();
    await expect(page.getByRole('heading', { name: /Управление ценами/i })).toBeVisible();

    const firstPriceInput = page.locator('input[type="number"]').first();
    const originalValue = await firstPriceInput.inputValue();

    await firstPriceInput.fill('615');
    await page.getByRole('button', { name: 'Сохранить все' }).click();
    await expect(page.getByText(/Изменения сохранены/i)).toBeVisible();

    await page.goto('/teplicy');
    await expect(page.locator('article').first()).toContainText('615 руб.');

    // Restore original value
    await page.goto('/admin');
    await page.getByLabel('Пароль доступа').fill('2026');
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.locator('input[type="number"]').first().fill(originalValue);
    await page.getByRole('button', { name: 'Сохранить все' }).click();
    await expect(page.getByText(/Изменения сохранены/i)).toBeVisible();
  });
});
