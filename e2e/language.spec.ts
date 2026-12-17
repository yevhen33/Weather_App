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
  await expect(page).toHaveTitle('О проекте · Weather App');

  await page.reload();
  await expect(page.getByRole('heading', { name: 'О проекте', level: 1 })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');

  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: 'About the app', level: 1 })).toBeVisible();
});
