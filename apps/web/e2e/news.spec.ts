import { chooseSetting, expect, test } from './mocks';

test('the news can be filtered, and the filter survives a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'News', exact: true }).first().click();
  await expect(page).toHaveTitle('World news · Skyhood');
  const events = page.getByRole('region', { name: 'Events' }).getByRole('listitem');
  await expect(page.getByText('Earthquake, magnitude 6.5')).toBeVisible();

  await page.getByRole('link', { name: 'Storms' }).click();
  await expect(page).toHaveURL(/\/news\?type=storm$/);
  await expect(page.getByText('Tropical cyclone Bertrand')).toBeVisible();
  await expect(page.getByText('Earthquake, magnitude 6.5')).toHaveCount(0);

  await page.reload();
  await expect(page.getByText('Tropical cyclone Bertrand')).toBeVisible();
  // Four filters and one storm.
  await expect(events).toHaveCount(5);

  await chooseSetting(page, /Settings/, 'Українська');
  await expect(page.getByText('Тропічний циклон Bertrand')).toBeVisible();
});

test('the last news opens offline and says how old it is', async ({ page }) => {
  await page.goto('/news');
  await expect(page.getByText('Updated 10 min ago')).toBeVisible();
  // Saved once a second at most.
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('skyhood:query-cache') ?? ''))
    .toContain('Bertrand');

  await page.route('**/api/news', route => route.abort());
  await page.reload();
  await expect(page.getByText('Tropical cyclone Bertrand')).toBeVisible();
  await expect(page.getByText('Updated 10 min ago')).toBeVisible();
});
