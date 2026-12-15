import { screen } from '@testing-library/react';
import HomePage, { HOME_FORECAST_DAYS } from './HomePage';
import { jsonResponse, mockFetch, renderWithProviders } from '../../test/utils';
import { makeForecastResponse } from '../../test/fixtures';

function stubGeolocation(impl: Geolocation['getCurrentPosition']) {
  vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition: impl } });
}

afterEach(() => vi.unstubAllGlobals());

describe('HomePage', () => {
  it('shows the weather for the detected location', async () => {
    stubGeolocation(success =>
      success({ coords: { latitude: 49.84, longitude: 24.03 } } as GeolocationPosition)
    );
    const fetchMock = mockFetch({
      'reverse-geocode-client': () =>
        jsonResponse({ city: 'Lviv', principalSubdivision: 'Lviv Oblast', countryName: 'Ukraine' }),
      'v1/forecast': () => jsonResponse(makeForecastResponse(HOME_FORECAST_DAYS))
    });

    renderWithProviders(<HomePage />);

    expect(await screen.findByRole('heading', { name: 'Lviv' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: `${HOME_FORECAST_DAYS}-day forecast` })
    ).toBeInTheDocument();
    const forecastUrl = new URL(String(fetchMock.mock.calls.at(-1)?.[0]));
    expect(forecastUrl.searchParams.get('latitude')).toBe('49.84');
  });

  it('falls back to Kyiv and explains why when location is denied', async () => {
    stubGeolocation((_success, failure) =>
      failure?.({ code: 1, message: 'denied' } as GeolocationPositionError)
    );
    mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(HOME_FORECAST_DAYS)) });

    renderWithProviders(<HomePage />);

    expect(await screen.findByText(/location access was denied/i)).toHaveTextContent(
      'Showing weather for Kyiv'
    );
    expect(screen.getByRole('link', { name: /search for your city/i })).toHaveAttribute(
      'href',
      '/search'
    );
    expect(await screen.findByRole('heading', { name: 'Kyiv' })).toBeInTheDocument();
  });

  it('still shows the forecast when reverse geocoding fails', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    stubGeolocation(success =>
      success({ coords: { latitude: 1, longitude: 2 } } as GeolocationPosition)
    );
    mockFetch({
      'reverse-geocode-client': () => jsonResponse({}, 500),
      'v1/forecast': () => jsonResponse(makeForecastResponse(HOME_FORECAST_DAYS))
    });

    renderWithProviders(<HomePage />);

    expect(await screen.findByRole('heading', { name: 'Your location' })).toBeInTheDocument();
  });
});
