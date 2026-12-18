import { expect, test } from './mocks';

test('feedback form validates, then sends a valid message', async ({ page }) => {
  await page.goto('/contacts');
  await page.getByRole('button', { name: 'Send' }).click();

  await expect(page.getByText('Please enter at least 2 characters')).toBeVisible();
  await expect(page.getByText('You need to accept the privacy policy')).toBeVisible();
  await expect(page.getByLabel(/Full name/)).toBeFocused();

  await page.getByLabel(/Full name/).fill('Olena Kovalenko');
  await page.getByLabel(/Email/).fill('olena@example.com');
  await page.getByRole('radio', { name: 'Good', exact: true }).check();
  await page.getByLabel(/Your message/).fill('Great app, thanks a lot!');
  await page.getByRole('checkbox', { name: /privacy policy/ }).check();
  await page.getByRole('button', { name: 'Send' }).click();

  await expect(page.getByRole('status').filter({ hasText: 'Thank you!' })).toBeVisible();
});

test('feedback form keeps the text when sending fails', async ({ page }) => {
  await page.route('**/api/contact', route => route.fulfill({ status: 502, body: '{}' }));
  await page.goto('/contacts');
  await page.getByLabel(/Full name/).fill('Olena Kovalenko');
  await page.getByLabel(/Email/).fill('olena@example.com');
  await page.getByRole('radio', { name: 'Good', exact: true }).check();
  await page.getByRole('checkbox', { name: /privacy policy/ }).check();
  await page.getByRole('button', { name: 'Send' }).click();

  await expect(page.getByText(/Couldn't send your message/)).toBeVisible();
  await expect(page.getByLabel(/Full name/)).toHaveValue('Olena Kovalenko');
});

test('unknown routes show the 404 page', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page).toHaveTitle('Page not found · Skyhood');
});
