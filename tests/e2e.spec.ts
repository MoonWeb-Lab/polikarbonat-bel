import { expect, test, type Page } from '@playwright/test';

async function dismissCookieIfVisible(page: Page) {
  const acceptBtn = page.getByRole('button', { name: 'Принять все' });
  if (await acceptBtn.isVisible().catch(() => false)) {
    await acceptBtn.click();
  }
}

test.describe('поликарбонат.бел E2E verification', () => {
  test('home page renders cleanly, removes discount promo, disables text caret, and supports cookie/privacy', async ({ page }) => {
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

    // Ensure unverified 20/40 BYN discount copy is completely absent
    await expect(page.locator('body')).not.toContainText('Скидка 20 руб.');
    await expect(page.locator('body')).not.toContainText('Сэкономьте 40 рублей');

    // Verify caret & cursor CSS rules prevent text caret on headings/paragraphs
    const h1Styles = await page.locator('h1').evaluate((el) => {
      const s = window.getComputedStyle(el);
      return { cursor: s.cursor, caretColor: s.caretColor, userSelect: s.userSelect };
    });
    expect(h1Styles.cursor).toBe('default');
    expect(h1Styles.caretColor).toBe('rgba(0, 0, 0, 0)');
    expect(h1Styles.userSelect).toBe('none');

    // Verify Viber link uses URL-encoded %2B
    const viberHref = await page.locator('a[href^="viber://"]').getAttribute('href');
    expect(viberHref).toBe('viber://chat?number=%2B375259057218');

    // Verify cookie banner & privacy policy modal
    const cookieHeading = page.getByText('Файлы cookie', { exact: true });
    await expect(cookieHeading).toBeVisible();
    await page.getByRole('button', { name: /Политика конфиденциальности/i }).first().click();
    await expect(page.getByRole('dialog')).toContainText('Законом Республики Беларусь');
    await page.getByRole('button', { name: 'Понятно, закрыть' }).click();
    await page.getByRole('button', { name: 'Принять все' }).click();
    await expect(cookieHeading).toBeHidden();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test('variant switching, installment sync, and full description modal work cleanly', async ({ page }) => {
    await page.goto('/teplicy');
    await dismissCookieIfVisible(page);
    await expect(page.getByRole('heading', { level: 1, name: /Теплицы из поликарбоната/i })).toBeVisible();

    const firstCard = page.locator('article').first();
    await expect(firstCard).toContainText('600 руб.');

    await firstCard.getByRole('radio', { name: '6 м' }).click();
    await expect(firstCard).toContainText('760 руб.');

    // Check full description modal opens, allows choosing variant inside, adding to cart, and closes
    await firstCard.getByRole('button', { name: /Полное описание и характеристики/i }).click();
    const detailsDialog = page.getByRole('dialog');
    await expect(detailsDialog).toContainText('горизонтальных стяжек');
    await detailsDialog.getByRole('radio', { name: /8 м/i }).click();
    await expect(detailsDialog).toContainText('900 руб.');
    await detailsDialog.getByRole('button', { name: /Добавить в заказ/i }).click();
    await expect(detailsDialog.getByRole('button', { name: /В заказе \(1\)/i })).toBeVisible();
    await detailsDialog.getByRole('button', { name: 'Закрыть карточку товара' }).click();

    // Check installment calculator jump
    await firstCard.getByRole('button', { name: /Рассрочка 0%/i }).click();
    const calcSection = page.locator('#rassrochka');
    await expect(calcSection).toContainText('760 руб.');
    await expect(calcSection).toContainText('380 руб.');
    await expect(calcSection).toContainText('190 руб.');
  });

  test('polycarbonate colors do not jump and include order note, and karkasy arcs render without photos', async ({ page }) => {
    await page.goto('/polikarbonat');
    await dismissCookieIfVisible(page);

    const firstCard = page.locator('article').first();
    await expect(firstCard).toContainText('Цветной поликарбонат под заказ от 2 дней.');
    await expect(firstCard.getByRole('button', { name: 'Терракот' })).toBeVisible();
    await expect(firstCard.getByRole('button', { name: 'Гранат' })).toBeVisible();

    const greenBtn = firstCard.getByRole('button', { name: 'Зеленый' });
    const redBtn = firstCard.getByRole('button', { name: 'Красный' });

    await page.evaluate(() => document.fonts.ready);
    await redBtn.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(300);

    const beforeRedBox = await redBtn.boundingBox();
    await greenBtn.click();
    await page.waitForTimeout(150);
    const afterRedBox = redBtn.boundingBox ? await redBtn.boundingBox() : null;

    expect(beforeRedBox).not.toBeNull();
    expect(afterRedBox).not.toBeNull();
    expect(Math.abs((afterRedBox?.x ?? 0) - (beforeRedBox?.x ?? 0))).toBeLessThan(1);
    expect(Math.abs((afterRedBox?.y ?? 0) - (beforeRedBox?.y ?? 0))).toBeLessThan(1);

    // Check /monolit includes new colors and note
    await page.goto('/monolit');
    const firstMonolit = page.locator('article').first();
    await expect(firstMonolit.getByRole('button', { name: 'Терракот' })).toBeVisible();
    await expect(firstMonolit.getByRole('button', { name: 'Гранат' })).toBeVisible();
    await expect(firstMonolit).toContainText('Цветной поликарбонат под заказ от 2 дней.');

    // Check /karkasy includes arcs without photos cleanly
    await page.goto('/karkasy');
    await expect(page.getByRole('heading', { level: 3, name: /Дуга цельногнутая 20x20 мм/i })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: /Дуга цельногнутая 40x20 мм/i })).toBeVisible();
    await expect(page.getByText('Фото пока не добавлено').first()).toBeVisible();
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img')).filter((img) => img.complete && img.naturalWidth === 0).length
    );
    expect(brokenImages).toBe(0);
  });

  test('multi-item order drawer collects multiple items and submits cleanly', async ({ page }) => {
    await page.goto('/polikarbonat');
    await dismissCookieIfVisible(page);
    await page.locator('article').first().getByRole('button', { name: 'В заявку' }).click();

    await page.goto('/komplektuyushchie');
    await page.locator('article').first().getByRole('button', { name: 'В заявку' }).click();

    await page.getByRole('button', { name: /Открыть список заказа \(2\)/i }).click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toContainText('Ваш заказ (2)');

    await drawer.getByLabel(/Телефон для связи/i).fill('123');
    await drawer.getByRole('button', { name: 'Оформить заказ' }).click();
    await expect(drawer.getByText(/Введите номер в формате/i)).toBeVisible();

    await drawer.getByLabel('Ваше имя').fill('Николай');
    await drawer.getByLabel(/Телефон для связи/i).fill('+375298466565');
    await drawer.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(drawer.getByText(/Заявка отправлена/i)).toBeVisible();
  });

  test('admin can add product, edit price, delete product, and restore', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Run admin CRUD test once on desktop');

    await page.goto('/admin');
    await page.getByLabel('Пароль доступа').fill('2026');
    await page.getByRole('button', { name: 'Войти' }).click();
    await expect(page.getByRole('heading', { name: /Управление каталогом/i })).toBeVisible();

    // Add a product, verify it appears, then delete it and restore clean state
    await page.getByRole('button', { name: 'Добавить товар' }).click();
    await expect(page.locator('input[value="Новая теплица или товар"]')).toBeVisible();
    await page.getByRole('button', { name: 'Удалить Новая теплица или товар' }).click();
    await expect(page.locator('input[value="Новая теплица или товар"]')).toHaveCount(0);

    // Edit price and save, verify on /teplicy, then restore
    const firstPriceInput = page.locator('input[type="number"]').first();
    const originalValue = await firstPriceInput.inputValue();

    await firstPriceInput.fill('615');
    await page.getByRole('button', { name: 'Сохранить все' }).click();
    await expect(page.getByText(/Изменения сохранены/i)).toBeVisible();

    await page.goto('/teplicy');
    await expect(page.locator('article').first()).toContainText('615 руб.');

    await page.goto('/admin');
    await page.getByLabel('Пароль доступа').fill('2026');
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.locator('input[type="number"]').first().fill(originalValue);
    await page.getByRole('button', { name: 'Сохранить все' }).click();
    await expect(page.getByText(/Изменения сохранены/i)).toBeVisible();
  });
});
