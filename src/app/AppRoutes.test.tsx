import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from './AppRoutes';
import { renderWithProviders } from '../test/utils';

describe('AppRoutes', () => {
  it('renders the 404 page for unknown routes', async () => {
    renderWithProviders(<AppRoutes />, { route: '/nope' });
    expect(await screen.findByRole('heading', { name: 'Error 404' })).toBeInTheDocument();
  });

  it('navigates between pages and marks the active link', async () => {
    renderWithProviders(<AppRoutes />, { route: '/about' });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'About the app' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');

    await userEvent.click(screen.getByRole('link', { name: 'Contacts' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /ready for criticism/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contacts' })).toHaveAttribute('aria-current', 'page');
  });

  it('has a skip link to the main content', async () => {
    renderWithProviders(<AppRoutes />, { route: '/search' });
    await screen.findByRole('heading', { level: 1 });
    expect(screen.getByRole('link', { name: /skip to content/i })).toHaveAttribute('href', '#main');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
  });

  it('links to the privacy page from the footer', async () => {
    renderWithProviders(<AppRoutes />, { route: '/about' });
    await screen.findByRole('heading', { level: 1, name: 'About the app' });

    await userEvent.click(screen.getByRole('link', { name: 'Privacy' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByText('weather-app:theme')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /BigDataCloud/ })).toHaveAttribute(
      'href',
      'https://www.bigdatacloud.com/privacy-and-cookie-policy'
    );
  });

  it.each([
    ['/search', 'Search cities · Weather App'],
    ['/about', 'About · Weather App'],
    ['/contacts', 'Contacts · Weather App'],
    ['/privacy', 'Privacy · Weather App'],
    ['/nope', 'Page not found · Weather App']
  ])('gives %s a unique document title', async (route, title) => {
    renderWithProviders(<AppRoutes />, { route });
    await screen.findByRole('heading', { level: 1 });
    await waitFor(() => expect(document.title).toBe(title));
  });

  it('moves focus to the main content and announces the new page after navigation', async () => {
    renderWithProviders(<AppRoutes />, { route: '/about' });
    await screen.findByRole('heading', { level: 1, name: 'About the app' });
    expect(screen.getByRole('main')).not.toHaveFocus();

    await userEvent.click(screen.getByRole('link', { name: 'Contacts' }));
    await screen.findByRole('heading', { level: 1, name: /ready for criticism/i });

    expect(screen.getByRole('main')).toHaveFocus();
    await waitFor(() =>
      expect(
        screen.getByText('Contacts · Weather App', { selector: '[aria-live]' })
      ).toBeInTheDocument()
    );
  });
});
