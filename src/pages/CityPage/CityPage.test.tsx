import { screen, waitFor } from '@testing-library/react';
import CityPage from './CityPage';
import { jsonResponse, mockFetch, renderWithProviders } from '../../test/utils';
import { kyivResult, makeForecastResponse } from '../../test/fixtures';

afterEach(() => vi.unstubAllGlobals());

describe('CityPage', () => {
  it('loads the city by id and shows a detailed forecast', async () => {
    mockFetch({
      'v1/get?id=703448': () => jsonResponse(kyivResult),
      'v1/forecast': () => jsonResponse(makeForecastResponse(7))
    });

    renderWithProviders(<CityPage />, { route: '/search/703448', path: '/search/:id' });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Weather in Kyiv' })
    ).toBeInTheDocument();
    expect(await screen.findAllByRole('article')).toHaveLength(7);
    await waitFor(() => expect(document.title).toBe('Weather in Kyiv · Weather App'));
  });

  it('rejects ids that are not numbers without calling the API', () => {
    const fetchMock = mockFetch({});
    renderWithProviders(<CityPage />, { route: '/search/abc', path: '/search/:id' });

    expect(screen.getByRole('alert')).toHaveTextContent(/unknown city/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows a not-found message when the API rejects the id', async () => {
    mockFetch({ 'v1/get': () => jsonResponse({ error: true }, 400) });
    renderWithProviders(<CityPage />, { route: '/search/1', path: '/search/:id' });

    expect(await screen.findByRole('alert')).toHaveTextContent(/city not found/i);
    await waitFor(() => expect(document.title).toBe('City not found · Weather App'));
  });

  it('does not call a server outage "city not found"', async () => {
    mockFetch({ 'v1/get': () => jsonResponse({}, 503) });
    renderWithProviders(<CityPage />, { route: '/search/703448', path: '/search/:id' });

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/could not load this city/i);
    expect(alert).toHaveTextContent(/temporarily unavailable/i);
  });
});
