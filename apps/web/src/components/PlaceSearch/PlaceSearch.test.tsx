import { act, screen, waitFor } from '@testing-library/react';
import { onlineManager } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { PlaceSearch } from './PlaceSearch';
import { jsonResponse, mockFetch, renderWithProviders } from '../../test/utils';
import { kyivResult, lvivResult } from '../../test/fixtures';

afterEach(() => vi.unstubAllGlobals());

function renderSearch() {
  return renderWithProviders(<PlaceSearch />, { route: '/search', path: '/search' });
}

describe('PlaceSearch', () => {
  it('shows matching cities after typing', async () => {
    mockFetch({ 'v1/search': () => jsonResponse({ results: [kyivResult, lvivResult] }) });
    renderSearch();

    await userEvent.type(screen.getByRole('combobox', { name: /search for a city/i }), 'Ky');

    const options = await screen.findAllByRole('option');
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveTextContent('Kyiv');
    expect(options[0]).toHaveTextContent('Kyiv City, Ukraine');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
  });

  it('does not search for a single character', async () => {
    const fetchMock = mockFetch({});
    renderSearch();

    await userEvent.type(screen.getByRole('combobox'), 'K');
    await new Promise(resolve => setTimeout(resolve, 400));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('supports keyboard navigation and selection', async () => {
    mockFetch({ 'v1/search': () => jsonResponse({ results: [kyivResult, lvivResult] }) });
    renderSearch();
    const input = screen.getByRole('combobox');

    await userEvent.type(input, 'Ukr');
    await screen.findAllByRole('option');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');

    const lviv = screen.getByRole('option', { name: /lviv/i });
    expect(lviv).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', lviv.id);

    await userEvent.keyboard('{Enter}');
    expect(await screen.findByText('Navigated away')).toBeInTheDocument();
  });

  it('closes the list on Escape', async () => {
    mockFetch({ 'v1/search': () => jsonResponse({ results: [kyivResult] }) });
    renderSearch();

    await userEvent.type(screen.getByRole('combobox'), 'Kyiv');
    await screen.findByRole('option');
    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('tells the user when nothing was found', async () => {
    mockFetch({ 'v1/search': () => jsonResponse({}) });
    renderSearch();

    await userEvent.type(screen.getByRole('combobox'), 'Qwzx');

    expect(await screen.findByText(/no cities found for “qwzx”/i)).toBeInTheDocument();
  });

  it('reports search errors', async () => {
    mockFetch({ 'v1/search': () => jsonResponse({}, 500) });
    renderSearch();

    await userEvent.type(screen.getByRole('combobox'), 'Kyiv');

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(/search is unavailable/i)
    );
  });

  it('does not open a stale result when Enter is pressed before the new search settles', async () => {
    mockFetch({ 'v1/search': () => jsonResponse({ results: [kyivResult] }) });
    renderSearch();
    const input = screen.getByRole('combobox');

    await userEvent.type(input, 'Ky');
    await screen.findByRole('option', { name: /kyiv/i });

    // Type more and press Enter immediately, inside the debounce window.
    await userEvent.type(input, 'xz{Enter}');

    expect(screen.queryByText('Navigated away')).not.toBeInTheDocument();
  });

  it('re-detects the location when "Weather for my location" is pressed', async () => {
    mockFetch({});
    const { queryClient } = renderSearch();
    queryClient.setQueryData(['current-place'], { place: kyivResult, fallbackReason: 'Denied.' });

    await userEvent.click(screen.getByRole('button', { name: /weather for my location/i }));

    expect(queryClient.getQueryData(['current-place'])).toBeUndefined();
    expect(await screen.findByText('Navigated away')).toBeInTheDocument();
  });

  it('explains that search needs a connection while offline', async () => {
    const fetchMock = mockFetch({ 'v1/search': () => jsonResponse({ results: [kyivResult] }) });
    act(() => onlineManager.setOnline(false));
    renderSearch();

    await userEvent.type(screen.getByRole('combobox'), 'Ky');

    expect(
      await screen.findByText(/city search needs an internet connection/i)
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
