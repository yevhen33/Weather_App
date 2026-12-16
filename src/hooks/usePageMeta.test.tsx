import { act, render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { usePageMeta } from './usePageMeta';

function Page({ title, description }: { title: string; description: string }) {
  usePageMeta(title, description);
  return null;
}

const describedBy = () =>
  document.head.querySelector<HTMLMetaElement>('meta[name="description"]')?.content;
const canonical = () => document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;

describe('usePageMeta', () => {
  afterEach(() => {
    document.head
      .querySelectorAll('meta[name="description"], link[rel="canonical"]')
      .forEach(el => el.remove());
  });

  it('sets the title, one description and a canonical URL per route', async () => {
    const router = createMemoryRouter(
      [
        { path: '/about/', element: <Page title="About" description="About the app." /> },
        { path: '/contacts', element: <Page title="Contacts" description="Send feedback." /> }
      ],
      { initialEntries: ['/about/?ref=x'] }
    );
    render(<RouterProvider router={router} />);

    expect(document.title).toBe('About · Weather App');
    expect(describedBy()).toBe('About the app.');
    // No trailing slash or query string, so variants of one page don't compete.
    expect(canonical()).toBe(`${window.location.origin}/about`);

    await act(() => router.navigate('/contacts'));

    expect(describedBy()).toBe('Send feedback.');
    expect(canonical()).toBe(`${window.location.origin}/contacts`);
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  });
});
