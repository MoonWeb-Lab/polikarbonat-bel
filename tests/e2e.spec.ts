import { expect, test, type Page } from '@playwright/test';

async function dismissCookieIfVisible(page: Page) {
  const acceptBtn = page.getByRole('button', { name: 'Принять все' });
  if (await acceptBtn.isVisible().catch(() => false)) {
    await acceptBtn.click();
  }
}

test.describe('поликарбонат.бел E2E verification', () => {
  test('home page renders cleanly, removes discount promo, disables text caret, and supports cookie/privacy', async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Brand name in header must never truncate even on narrow screens
    const brandSpan = page.locator('header a[aria-label="На главную поликарбонат.бел"] .font-display');
    await expect(brandSpan).toHaveText('поликарбонат.бел');
    const brandNoTruncate = await brandSpan.evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
    expect(brandNoTruncate).toBe(true);

    const heroImg = page.locator('img').first();
    await expect(heroImg).toBeVisible();
    const naturalWidth = await heroImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);

    // On mobile, the hero payment banner sits below the greenhouse image without covering it
    if (testInfo.project.name === 'mobile') {
      const heroBox = await heroImg.boundingBox();
      const promoBox = await page.getByText('Оплата после доставки на адрес или рассрочка 0%').first().boundingBox();
      expect(heroBox).not.toBeNull();
      expect(promoBox).not.toBeNull();
      expect((promoBox?.y ?? 0) >= (heroBox?.y ?? 0) + (heroBox?.height ?? 0) - 2).toBe(true);
    }

    // Ensure removed delivery regions (Brest, Grodno) are absent and new phone & Viber are shown
    await expect(page.locator('#delivery')).not.toContainText('Брестская область');
    await expect(page.locator('#delivery')).not.toContainText('Гродненская область');
    await expect(page.locator('footer')).toContainText('+375 (29) 160-68-46');

    // Ensure unverified 20/40 BYN discount & removed passport promo are absent, and admin links are hidden
    await expect(page.locator('body')).not.toContainText('Скидка 20 руб.');
    await expect(page.locator('body')).not.toContainText('Сэкономьте 40 рублей');
    await expect(page.locator('body')).not.toContainText('Нужен только паспорт для оформления на месте');
    await expect(page.locator('header')).not.toContainText('Редактор цен');
    await expect(page.locator('footer')).not.toContainText('Управление товарами и ценами');

    // Verify caret & cursor CSS rules prevent text caret on headings/paragraphs
    const h1Styles = await page.locator('h1').evaluate((el) => {
      const s = window.getComputedStyle(el);
      return { cursor: s.cursor, caretColor: s.caretColor, userSelect: s.userSelect };
    });
    expect(h1Styles.cursor).toBe('default');
    expect(h1Styles.caretColor).toBe('rgba(0, 0, 0, 0)');
    expect(h1Styles.userSelect).toBe('none');

    // Verify Viber link uses URL-encoded %2B and updated number
    const viberHref = await page.locator('a[href^="viber://"]').getAttribute('href');
    expect(viberHref).toBe('viber://chat?number=%2B375298466565');

    // Verify Catalog and Contacts buttons exist in header
    await expect(page.locator('header').getByRole('button', { name: 'Каталог' }).first()).toBeVisible();
    await expect(page.locator('header').getByRole('button', { name: 'Контакты' }).first()).toBeVisible();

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

    // Check /karkasy includes real frame photos and the newly added arc and beam photos
    await page.goto('/karkasy');
    await expect(page.getByRole('heading', { level: 3, name: /Дуга цельногнутая 20x20 мм/i })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: /Дуга цельногнутая 40x20 мм/i })).toBeVisible();
    await expect(page.getByText('Фото пока не добавлено')).toHaveCount(0);

    const frame20Src = await page
      .locator('article', { hasText: 'Каркас теплицы 20x20 мм' })
      .locator('img')
      .getAttribute('src');
    expect(frame20Src).toContain('718168362722-karkas-teplitsi-34m-4020mm-shag-067.jpg');

    expect(
      await page.locator('article', { hasText: 'Дуга цельногнутая 20x20 мм' }).locator('img').getAttribute('src')
    ).toContain('duga-20x20.jpg');
    expect(
      await page.locator('article', { hasText: 'Дуга цельногнутая 40x20 мм' }).locator('img').getAttribute('src')
    ).toContain('duga-40x20.jpg');
    expect(
      await page.locator('article', { hasText: 'Перемычка продольная профиль 20x20' }).locator('img').getAttribute('src')
    ).toContain('peremychka-20x20.jpg');

    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img')).filter((img) => img.complete && img.naturalWidth === 0).length
    );
    expect(brokenImages).toBe(0);

    // Check /besedki Тюльпан matches поликарбонат.бел specs
    await page.goto('/besedki');
    const tyulpanCard = page.locator('article').first();
    await expect(tyulpanCard).toContainText('1,48 м');
    await expect(tyulpanCard).toContainText('2,8 м');
    await expect(tyulpanCard).toContainText(/шлифованная сухая обрезная доска/i);
  });

  test('multi-item order drawer locks page scroll, prefills erasable +375, and submits cleanly', async ({ page }) => {
    await page.goto('/polikarbonat');
    await dismissCookieIfVisible(page);
    await page.locator('article').first().getByRole('button', { name: 'В заявку' }).click();

    await page.goto('/komplektuyushchie');
    await page.locator('article').first().getByRole('button', { name: 'В заявку' }).click();

    await page.getByRole('button', { name: /Открыть список заказа \(2\)/i }).click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toContainText('Ваш заказ (2)');

    // Background page scroll must stay completely frozen while inside order drawer
    const beforeWheelMainY = (await page.locator('main').boundingBox())?.y ?? 0;
    await page.mouse.move(100, 200);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(150);
    const afterWheelMainY = (await page.locator('main').boundingBox())?.y ?? 0;
    expect(Math.abs(afterWheelMainY - beforeWheelMainY)).toBeLessThan(1);

    // Phone field starts with +375 and allows erasing the prefix completely
    const phoneInput = drawer.getByLabel(/Телефон для связи/i);
    await expect(phoneInput).toHaveValue('+375');
    await phoneInput.click();
    await phoneInput.press('Backspace');
    await expect(phoneInput).toHaveValue('+37');
    await phoneInput.press('Backspace');
    await phoneInput.press('Backspace');
    await phoneInput.press('Backspace');
    await expect(phoneInput).toHaveValue('');

    await phoneInput.fill('123');
    await drawer.getByRole('button', { name: 'Оформить заказ' }).click();
    await expect(drawer.getByText(/Введите номер в формате/i)).toBeVisible();

    await drawer.getByLabel('Ваше имя').fill('Николай');
    await phoneInput.fill('+375298466565');
    await expect(phoneInput).toHaveValue('+375 (29) 846-65-65');
    await drawer.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(drawer.getByText(/Заявка принята! Мы скоро свяжемся с вами/i)).toBeVisible();
    await drawer.getByRole('button', { name: 'Закрыть', exact: true }).click();
    await expect(drawer).toBeHidden();

    // Background scroll unlocked after closing
    const unlockedOverflow = await page.evaluate(() => document.body.style.overflow);
    expect(unlockedOverflow).toBe('');
  });

  test('admin uses hashed auth without hint and works cleanly on desktop and mobile', async ({ page }, testInfo) => {
    await page.goto('/admin');
    await dismissCookieIfVisible(page);
    await expect(page.locator('main')).not.toContainText('P4n-nbV-xxy-w35');

    await page.getByLabel('Пароль доступа').fill('P4n-nbV-xxy-w35');
    await page.getByRole('button', { name: 'Войти' }).click();
    await expect(page.getByRole('heading', { name: /Управление каталогом/i })).toBeVisible();

    if (testInfo.project.name === 'mobile') {
      // Mobile has category filter pills, all 4 main tabs without horizontal overflow, and can add & delete a product
      for (const tabName of ['Блоки и тексты', 'Контакты и заявки', 'Настройки SEO', 'Каталог и товары']) {
        await page.getByRole('button', { name: tabName }).click();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        expect(overflow).toBe(false);
      }

      await page.getByRole('button', { name: 'Теплицы', exact: true }).click();
      await page.getByRole('button', { name: 'Добавить товар' }).click();
      await expect(page.locator('input[value="Новая теплица или товар"]')).toBeVisible();
      await page.getByRole('button', { name: 'Удалить Новая теплица или товар' }).first().click();
      await expect(page.locator('input[value="Новая теплица или товар"]')).toHaveCount(0);

      // Mobile bottom quick-save bar is visible and works
      await page.getByRole('button', { name: 'Сохранить все' }).click();
      await expect(page.getByText(/Сохранено в текущем браузере|Изменения сохранены на сервере/i)).toBeVisible();
      return;
    }

    // Verify all 4 Stage 2 admin tabs work cleanly
    await page.getByRole('button', { name: 'Блоки и тексты' }).click();
    await expect(page.getByRole('heading', { name: 'Главный экран (Hero)' })).toBeVisible();

    await page.getByRole('button', { name: 'Контакты и заявки' }).click();
    await expect(page.getByRole('heading', { name: /Прием заявок на почту/i })).toBeVisible();
    await expect(page.locator('input[type="email"]')).toHaveValue('vladgaluhin260@gmail.com');

    await page.getByRole('button', { name: 'Настройки SEO' }).click();
    await expect(page.getByRole('heading', { name: /Поисковая оптимизация/i })).toBeVisible();

    await page.getByRole('button', { name: 'Каталог и товары' }).click();

    // Add a product, verify it appears, then delete it and restore clean state
    await page.getByRole('button', { name: 'Добавить товар' }).click();
    await expect(page.locator('input[value="Новая теплица или товар"]')).toBeVisible();
    await page.getByRole('button', { name: 'Удалить Новая теплица или товар' }).first().click();
    await expect(page.locator('input[value="Новая теплица или товар"]')).toHaveCount(0);

    // Edit price and save, verify on /teplicy, then restore
    const firstPriceInput = page.locator('input[type="number"]').first();
    const originalValue = await firstPriceInput.inputValue();

    await firstPriceInput.fill('615');
    await page.getByRole('button', { name: 'Сохранить все' }).click();
    await expect(page.getByText(/Сохранено в текущем браузере|Изменения сохранены на сервере/i)).toBeVisible();

    await page.goto('/teplicy');
    await expect(page.locator('article').first()).toContainText('615 руб.');

    await page.goto('/admin');
    await page.getByLabel('Пароль доступа').fill('P4n-nbV-xxy-w35');
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.locator('input[type="number"]').first().fill(originalValue);
    await page.getByRole('button', { name: 'Сохранить все' }).click();
    await expect(page.getByText(/Сохранено в текущем браузере|Изменения сохранены на сервере/i)).toBeVisible();
  });
});
