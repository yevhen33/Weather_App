import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WeatherView } from './WeatherView';
import { jsonResponse, mockFetch, renderWithProviders } from '../../test/utils';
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
  });

  it('renders detailed day cards', async () => {
    mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(2)) });
    renderWithProviders(<WeatherView place={kyivPlace} days={2} detailed />);

    expect(
      await screen.findByRole('heading', { name: '2-day detailed forecast' })
    ).toBeInTheDocument();
    const today = screen.getByRole('article', { name: 'Today' });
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

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load the forecast/i);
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
});
