import { expect, test } from './mocks';

test('a picked theme survives a reload and is applied before the app runs', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('button', { name: 'Dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  // Block the app bundle: only public/theme-init.js can set the theme now, which proves
  // there is no light flash before React hydrates.
  await page.route('**/assets/*.js', route => route.abort());
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#root')).toBeEmpty();
});
