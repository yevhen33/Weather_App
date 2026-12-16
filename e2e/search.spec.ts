import { expect, test } from './mocks';

test('search by keyboard, open the city, then reload the deep link', async ({ page }) => {
  await page.goto('/search');
  const search = page.getByRole('combobox');
  await search.fill('Ky');
  await expect(page.getByRole('option', { name: /Kyiv/ })).toBeVisible();

  await search.press('ArrowDown');
  await search.press('Enter');

  await expect(page).toHaveURL(/\/search\/703448$/);
  await expect(page.getByRole('heading', { name: 'Weather in Kyiv', level: 1 })).toBeVisible();
  await expect(page).toHaveTitle('Weather in Kyiv · Weather App');

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Weather in Kyiv', level: 1 })).toBeVisible();
});

test('an unknown city id shows a not-found state', async ({ page }) => {
  await page.goto('/search/999');
  await expect(page.getByText(/couldn.t find|not found/i).first()).toBeVisible();
});

test.describe('on a 375 px phone', () => {
  test.use({ viewport: { width: 375, height: 800 } });

  test('the city page never scrolls horizontally', async ({ page }) => {
    await page.goto('/search/703448');
    await expect(page.getByRole('heading', { name: 'Weather in Kyiv' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Air quality' })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBe(0);
  });
});
