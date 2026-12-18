import { expect, test } from './mocks';
import { kyivResult } from '../src/test/fixtures';

test.describe('in a Russian browser', () => {
  test.use({ locale: 'ru-RU' });

  test('the app starts in Russian and asks for Russian city names', async ({ page }) => {
    await page.route('https://geocoding-api.open-meteo.com/v1/get?**', route => {
      expect(new URL(route.request().url()).searchParams.get('language')).toBe('ru');
      return route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ ...kyivResult, name: 'Киев', country: 'Украина' })
      });
    });

    await page.goto('/search/703448');

    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expect(page.getByRole('heading', { name: 'Погода: Киев', level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Подробный прогноз на 7 дней' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Русский' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });
});

test('a picked language survives a reload', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: 'About the app', level: 1 })).toBeVisible();

  await page.getByRole('button', { name: 'Русский' }).click();
  await expect(page.getByRole('heading', { name: 'О проекте', level: 1 })).toBeVisible();
  await expect(page).toHaveTitle('О проекте · Skyhood');

  await page.reload();
  await expect(page.getByRole('heading', { name: 'О проекте', level: 1 })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');

  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: 'About the app', level: 1 })).toBeVisible();
});

test.describe('a secondary page in a Russian browser', () => {
  test.use({ locale: 'ru-RU' });

  test('never shows English while its texts load', async ({ page }) => {
    let release = (): void => {};
    const released = new Promise<void>(resolve => {
      release = resolve;
    });
    await page.route(/ru\.pages-.*\.js/, async route => {
      await released;
      await route.continue();
    });

    const pageChunk = page.waitForResponse(/PrivacyPage-.*\.js/);
    const textsChunk = page.waitForRequest(/ru\.pages-.*\.js/);
    await page.goto('/privacy', { waitUntil: 'commit' });
    await Promise.all([pageChunk, textsChunk]);
    await expect(page.getByRole('navigation')).toContainText('О проекте');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(0);

    release();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Конфиденциальность');
  });
});

test('switching the language on a secondary page translates its texts', async ({ page }) => {
  await page.goto('/privacy');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
  await page.getByRole('button', { name: 'Русский' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Конфиденциальность');
  await expect(page).toHaveTitle('Конфиденциальность · Skyhood');
});
