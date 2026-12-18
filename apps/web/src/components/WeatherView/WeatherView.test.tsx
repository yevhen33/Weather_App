import { act, screen, within } from '@testing-library/react';
import { focusManager, onlineManager } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { WeatherView } from './WeatherView';
import { FORECAST_REFRESH_MS } from '../../hooks/queries';
import { callsTo, jsonResponse, mockFetch, renderWithProviders } from '../../test/utils';
import { kyivPlace, makeForecastResponse } from '../../test/fixtures';

afterEach(() => vi.unstubAllGlobals());

describe('WeatherView', () => {
  it('renders current conditions and a compact daily list', async () => {
    mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(3)) });
    renderWithProviders(<WeatherView place={kyivPlace} days={3} />);

    expect(screen.getByRole('status')).toHaveTextContent(/loading forecast/i);

    expect(await screen.findByRole('heading', { name: 'Kyiv' })).toBeInTheDocument();
    expect(screen.getByText('Kyiv City, Ukraine')).toBeInTheDocument();
    expect(screen.getByTestId('current-temp')).toHaveTextContent('-2°C');
    expect(screen.getByText('Overcast')).toBeInTheDocument();
    expect(screen.getByText(/1\.8 m\/s WNW/)).toBeInTheDocument();

    const days = screen.getAllByTestId('daily-item');
    expect(days).toHaveLength(3);
    expect(within(days[0] as HTMLElement).getByText('Today')).toBeInTheDocument();
    expect(within(days[1] as HTMLElement).getByText('Tomorrow')).toBeInTheDocument();
    expect(within(days[2] as HTMLElement).getByText('Thu')).toBeInTheDocument();
    expect(
      within(days[0] as HTMLElement).getByRole('img', { name: 'Slight snowfall' })
    ).toBeInTheDocument();
    // Each condition is announced once (by the icon), and temperatures say which is which.
    expect(within(days[0] as HTMLElement).queryByText('Slight snowfall')).not.toBeInTheDocument();
    expect(
      within(days[0] as HTMLElement).getByText(/^High .* degrees Celsius,$/)
    ).toBeInTheDocument();
    expect(
      within(days[0] as HTMLElement).getByText(/^low .* degrees Celsius$/)
    ).toBeInTheDocument();
  });

  it('renders detailed day cards', async () => {
    mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(2)) });
    renderWithProviders(<WeatherView place={kyivPlace} days={2} detailed />);

    expect(
      await screen.findByRole('heading', { name: '2-day detailed forecast' })
    ).toBeInTheDocument();
    const today = await screen.findByRole('article', { name: 'Today' });
    expect(within(today).getByText('Wind gusts')).toBeInTheDocument();
    expect(within(today).getByText('6.1 m/s')).toBeInTheDocument();
    expect(within(today).getByText('07:51')).toBeInTheDocument();
  });

  it('shows an error with a working retry button', async () => {
    let calls = 0;
    mockFetch({
      'v1/forecast': () => {
        calls += 1;
        return calls === 1 ? jsonResponse({}, 503) : jsonResponse(makeForecastResponse(1));
      }
    });
    renderWithProviders(<WeatherView place={kyivPlace} days={1} />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/could not load the forecast/i);
    expect(alert).toHaveTextContent(/temporarily unavailable/i);
    expect(alert).not.toHaveTextContent(/503/);
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));

    expect(await screen.findByRole('heading', { name: 'Kyiv' })).toBeInTheDocument();
  });

  it('shows a dash for values the API did not provide', async () => {
    const raw = makeForecastResponse(1);
    raw.current.temperature_2m = null;
    raw.current.wind_speed_10m = null;
    raw.current.wind_direction_10m = null;
    mockFetch({ 'v1/forecast': () => jsonResponse(raw) });
    renderWithProviders(<WeatherView place={kyivPlace} days={1} />);

    expect(await screen.findByTestId('current-temp')).toHaveTextContent('—');
    expect(screen.getByText('Wind').closest('div')).toHaveTextContent('Wind—');
    expect(screen.queryByText('0°C')).not.toBeInTheDocument();
  });

  describe('freshness', () => {
    afterEach(() => {
      vi.useRealTimers();
      focusManager.setFocused(undefined);
    });

    it('shows a live local clock for the place and when the data was checked', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date('2026-12-16T17:03:00Z') });
      mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(3)) });
      renderWithProviders(<WeatherView place={kyivPlace} days={3} />);

      expect(await screen.findByText('Local time 19:03 · Europe/Kyiv')).toBeInTheDocument();
      expect(screen.getByText(/conditions as of .* · updated just now/i)).toBeInTheDocument();

      await act(() => vi.advanceTimersByTimeAsync(2 * 60_000));

      expect(screen.getByText('Local time 19:05 · Europe/Kyiv')).toBeInTheDocument();
      expect(screen.getByText(/updated 2 min ago/i)).toBeInTheDocument();
    });

    it('moves "Today" and the hourly strip on when the data is from yesterday', async () => {
      // Fetched 2026-12-15 21:00 in Kyiv (fixtures); reopened at 08:05 the next morning.
      vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-16T06:05:00Z') });
      mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(3)) });
      renderWithProviders(<WeatherView place={kyivPlace} days={3} />);

      const list = await screen.findByRole('region', { name: /2-day forecast/i });
      const items = within(list).getAllByTestId('daily-item');
      expect(items).toHaveLength(2);
      expect(items[0]).toHaveTextContent('Today');
      expect(items[0]).toHaveTextContent('Dec 16');
      expect(items[1]).toHaveTextContent('Tomorrow');
      expect(within(list).queryByText('Dec 15')).not.toBeInTheDocument();

      const hourly = screen.getByRole('region', { name: /next 24 hours, scroll/i });
      const times = within(hourly)
        .getAllByRole('listitem')
        .map(item => item.querySelector('.hourly__time')?.textContent);
      expect(times.slice(0, 3)).toEqual(['Now', '09:00', '10:00']);
    });

    it('refreshes on demand', async () => {
      const fetchMock = mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(3)) });
      renderWithProviders(<WeatherView place={kyivPlace} days={3} />);
      await screen.findByRole('heading', { name: 'Kyiv' });

      await userEvent.click(screen.getByRole('button', { name: 'Refresh' }));

      await vi.waitFor(() => expect(callsTo(fetchMock, 'v1/forecast')).toHaveLength(2));
    });

    it('refetches periodically while the tab is open', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      const fetchMock = mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(3)) });
      renderWithProviders(<WeatherView place={kyivPlace} days={3} />);
      await screen.findByRole('heading', { name: 'Kyiv' });

      await act(() => vi.advanceTimersByTimeAsync(FORECAST_REFRESH_MS + 1_000));

      expect(callsTo(fetchMock, 'v1/forecast')).toHaveLength(2);
    });

    it('refetches stale data when the window regains focus', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      const fetchMock = mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(3)) });
      renderWithProviders(<WeatherView place={kyivPlace} days={3} />);
      await screen.findByRole('heading', { name: 'Kyiv' });

      act(() => focusManager.setFocused(false));
      await act(() => vi.advanceTimersByTimeAsync(6 * 60_000));
      act(() => focusManager.setFocused(true));

      await vi.waitFor(() => expect(callsTo(fetchMock, 'v1/forecast')).toHaveLength(2));
    });

    it('keeps the last forecast on screen when a background refresh fails', async () => {
      let fail = false;
      mockFetch({
        'v1/forecast': () => (fail ? jsonResponse({}, 503) : jsonResponse(makeForecastResponse(3)))
      });
      renderWithProviders(<WeatherView place={kyivPlace} days={3} />);
      await screen.findByRole('heading', { name: 'Kyiv' });

      fail = true;
      await userEvent.click(screen.getByRole('button', { name: 'Refresh' }));

      expect(await screen.findByText(/couldn't update, last checked/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Kyiv' })).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  describe('offline', () => {
    it('waits for the connection instead of spinning forever', async () => {
      const fetchMock = mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(3)) });
      act(() => onlineManager.setOnline(false));
      renderWithProviders(<WeatherView place={kyivPlace} days={3} />);

      expect(await screen.findByRole('alert')).toHaveTextContent(/you're offline/i);
      expect(fetchMock).not.toHaveBeenCalled();

      act(() => onlineManager.setOnline(true));

      expect(await screen.findByRole('heading', { name: 'Kyiv' })).toBeInTheDocument();
    });

    it('keeps the loaded forecast and says it is offline', async () => {
      mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(3)) });
      renderWithProviders(<WeatherView place={kyivPlace} days={3} />);
      await screen.findByRole('heading', { name: 'Kyiv' });

      act(() => onlineManager.setOnline(false));

      expect(screen.getByText(/offline, last checked just now/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Kyiv' })).toBeInTheDocument();
    });
  });
});

describe('WeatherView extra conditions', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows pressure with its trend, UV level, visibility, cloud cover and dew point', async () => {
    mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(3)) });
    renderWithProviders(<WeatherView place={kyivPlace} days={3} />);
    await screen.findByRole('heading', { name: 'Kyiv' });

    const stat = (label: string) => screen.getByText(label, { selector: 'dt' }).nextElementSibling;
    expect(stat('Pressure')).toHaveTextContent('1019 hPafalling');
    expect(stat('UV index')).toHaveTextContent('0Low');
    expect(stat('Visibility')).toHaveTextContent('12.4 km');
    expect(stat('Cloud cover')).toHaveTextContent('96%');
    expect(stat('Dew point')).toHaveTextContent('-3°');
    expect(stat('Gusts')).toHaveTextContent('4.2 m/s');
  });

  it('shows daylight duration in the detailed view', async () => {
    mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(3)) });
    renderWithProviders(<WeatherView place={kyivPlace} days={3} detailed />);
    await screen.findByRole('heading', { name: 'Kyiv' });
    expect(screen.getAllByText('8 h 3 min').length).toBeGreaterThan(0);
  });
});
