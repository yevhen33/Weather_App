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
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /^7-day forecast for Kyiv, Ukraine/
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/search\/703448$/);

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Weather in Kyiv', level: 1 })).toBeVisible();
});

test('an unknown city id shows a not-found state', async ({ page }) => {
  await page.goto('/search/999');
  await expect(page.getByText(/couldn.t find|not found/i).first()).toBeVisible();
});

// Russian labels are longer, so the narrow layouts are checked in both languages.
const LOCALES = [
  { locale: 'en-US', heading: 'Weather in Kyiv', airQuality: 'Air quality' },
  { locale: 'ru-RU', heading: 'Погода: Kyiv', airQuality: 'Качество воздуха' }
];

for (const width of [320, 375])
  for (const { locale, heading, airQuality } of LOCALES) {
    test.describe(`on a ${width} px phone in ${locale}`, () => {
      test.use({ viewport: { width, height: 800 }, locale });

      test('the city page never scrolls horizontally', async ({ page }) => {
        await page.goto('/search/703448');
        await expect(page.getByRole('heading', { name: heading })).toBeVisible();
        await expect(page.getByRole('region', { name: airQuality })).toBeVisible();

        // Elements sticking out of the viewport, ignoring content of horizontal scrollers
        // (the hourly forecast scrolls on purpose): this is the failure message when it breaks.
        const offenders = await page.evaluate(() => {
          const viewport = document.documentElement.clientWidth;
          const insideScroller = (el: Element) => {
            for (let node = el.parentElement; node; node = node.parentElement) {
              const { overflowX } = getComputedStyle(node);
              if (overflowX === 'auto' || overflowX === 'scroll') return true;
            }
            return false;
          };
          return Array.from(document.querySelectorAll('body *'))
            .filter(el => el.getBoundingClientRect().right > viewport + 0.5 && !insideScroller(el))
            .map(el => {
              const { right } = el.getBoundingClientRect();
              const label = el.getAttribute('class') ?? '';
              return `${el.tagName.toLowerCase()}.${label.split(' ')[0]} right=${Math.round(right)} "${(el.textContent ?? '').trim().slice(0, 40)}"`;
            });
        });
        expect(offenders).toEqual([]);
      });
    });
  }
