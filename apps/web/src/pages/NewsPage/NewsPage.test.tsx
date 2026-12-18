import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { onlineManager } from '@tanstack/react-query';
import NewsPage from './NewsPage';
import { useLanguageStore } from '../../store/languageStore';
import { useUnitsStore } from '../../store/unitsStore';
import { jsonResponse, mockFetch, renderWithProviders } from '../../test/utils';
import { makeNewsResponse } from '../../test/fixtures';

afterEach(() => {
  vi.unstubAllGlobals();
  onlineManager.setOnline(true);
  act(() => useLanguageStore.getState().setLanguage('en'));
});

function renderNews(changes: Parameters<typeof makeNewsResponse>[0] = {}, route = '/news') {
  mockFetch({ '/api/news': () => jsonResponse(makeNewsResponse(changes)) });
  return renderWithProviders(<NewsPage />, { route });
}

const events = () => screen.getByRole('region', { name: 'Events' });

describe('NewsPage', () => {
  it('describes every type of event and links to its source', async () => {
    renderNews();

    const storm = await screen.findByRole('link', { name: /Tropical cyclone Bertrand/ });
    expect(storm).toHaveTextContent('South Indian Ocean, wind up to 67 m/s');
    expect(storm).toHaveAttribute('href', expect.stringContaining('worldview.earthdata.nasa.gov'));
    // In words, not only by color.
    expect(within(storm).getByText('Major')).toBeInTheDocument();

    const quake = screen.getByRole('link', { name: /Earthquake, magnitude 6.5/ });
    expect(quake).toHaveTextContent('74 km ENE of Dingxi, China');
    expect(within(quake).queryByText('Major')).not.toBeInTheDocument();

    const volcano = screen.getByRole('link', { name: /Eruption: Karangtang/ });
    expect(volcano).toHaveTextContent('IndonesiaDecember 8');
    expect(screen.getByText('Updated 10 min ago')).toBeInTheDocument();
  });

  it('uses the chosen units and language', async () => {
    useUnitsStore.setState({ windSpeed: 'kmh' });
    act(() => useLanguageStore.getState().setLanguage('ru'));
    renderNews();
    const storm = await screen.findByRole('link', { name: /Тропический циклон Bertrand/ });
    expect(storm).toHaveTextContent('Юг Индийского океана, ветер до 241 км/ч');
    expect(screen.getByText('Землетрясение магнитудой 6,5')).toBeInTheDocument();
    expect(screen.getByText('Сейчас Эль-Ниньо')).toBeInTheDocument();
  });

  it('filters by type through the address', async () => {
    renderNews({}, '/news?type=volcano');
    await screen.findByText('Eruption: Karangtang');
    expect(within(events()).queryByText(/Earthquake, magnitude/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volcanoes' })).toHaveAttribute('aria-current', 'page');

    await userEvent.click(screen.getByRole('link', { name: 'All' }));
    expect(screen.getByText(/Earthquake, magnitude/)).toBeInTheDocument();
  });

  it('shows everything for an unknown type', async () => {
    renderNews({}, '/news?type=aliens');
    expect(await screen.findByText(/Earthquake, magnitude/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'page');
  });

  it('says when there are no events', async () => {
    renderNews({ events: [] }, '/news?type=storm');
    expect(await screen.findByText('No hurricanes or typhoons right now.')).toBeInTheDocument();
  });

  it('says which source is missing instead of claiming there were no events', async () => {
    renderNews({ events: [], unavailable: ['earthquakes', 'enso'], enso: null });
    expect(await screen.findByText('Some events are missing')).toBeInTheDocument();
    expect(
      screen.getByText('The earthquake service is not answering right now.')
    ).toBeInTheDocument();
    expect(screen.queryByText('No major events right now.')).not.toBeInTheDocument();
    expect(screen.queryByText('El Niño and La Niña')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Storms' }));
    expect(screen.queryByText('Some events are missing')).not.toBeInTheDocument();
    expect(screen.getByText('No hurricanes or typhoons right now.')).toBeInTheDocument();
  });

  it.each([
    [{ phase: 'laNina', stage: 'watch' }, 'La Niña may develop'],
    [{ phase: 'neutral', stage: null }, 'Neither of them now']
  ] as const)('explains the state of the Pacific: %o', async (state, title) => {
    renderNews({ enso: { issued: '2026-12-10', url: 'https://example.com/', ...state } });
    expect(await screen.findByText(title)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /NOAA report, December 10, 2026/ })).toBeVisible();
  });

  it('offers to try again when the news fails to load', async () => {
    let isUp = false;
    mockFetch({
      '/api/news': () =>
        isUp ? jsonResponse(makeNewsResponse()) : jsonResponse({ error: 'unavailable' }, 502)
    });
    renderWithProviders(<NewsPage />, { route: '/news' });
    expect(await screen.findByText("Couldn't load the news")).toBeInTheDocument();
    isUp = true;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(/Earthquake, magnitude/)).toBeInTheDocument();
  });

  it('waits for the connection when offline without saved news', async () => {
    onlineManager.setOnline(false);
    renderNews();
    expect(
      await screen.findByText('The news will load once you are back online.')
    ).toBeInTheDocument();
  });
});
