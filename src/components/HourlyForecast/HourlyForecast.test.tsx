import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HourlyForecast } from './HourlyForecast';
import { DayDetailsCard } from '../DayDetailsCard/DayDetailsCard';
import { toForecast } from '../../api/openMeteo';
import { hoursForDate, upcomingHours } from '../../lib/hourly';
import { makeForecastResponse } from '../../test/fixtures';

const forecast = toForecast(makeForecastResponse(3));

describe('HourlyForecast', () => {
  it('lists each hour with time, condition, temperature and precipitation chance', () => {
    render(
      <HourlyForecast
        hours={upcomingHours(forecast.hourly, '2026-12-15T21:10')}
        title="Next 24 hours"
        startsNow
      />
    );

    const region = screen.getByRole('region', { name: /next 24 hours, scroll horizontally/i });
    expect(region).toHaveAttribute('tabindex', '0');
    const items = within(region).getAllByRole('listitem');
    expect(items).toHaveLength(24);
    expect(items[0]).toHaveTextContent('Now');
    expect(items[1]).toHaveTextContent('22:00');
    // 21:00 in the fixture: -5 + 21 * 0.5 = 5.5 → 6°, 84% chance.
    expect(within(items[0] as HTMLElement).getByText('6 degrees Celsius,')).toBeInTheDocument();
    expect(
      within(items[0] as HTMLElement).getByText('84% chance of precipitation')
    ).toBeInTheDocument();
    expect(
      within(items[0] as HTMLElement).getByRole('img', { name: 'Overcast' })
    ).toBeInTheDocument();
  });

  it('draws a temperature line and precipitation bars, hidden from assistive tech', () => {
    const { container } = render(
      <HourlyForecast hours={hoursForDate(forecast.hourly, '2026-12-16')} title="Hourly" />
    );
    const chart = container.querySelector('svg.hourly-chart');
    expect(chart).toHaveAttribute('aria-hidden', 'true');
    expect(chart?.querySelector('.hourly-chart__line')?.getAttribute('d')).toMatch(/^M/);
    expect(chart?.querySelectorAll('.hourly-chart__point')).toHaveLength(24);
    // Midnight has a 0% chance, so 23 bars.
    expect(chart?.querySelectorAll('.hourly-chart__bar')).toHaveLength(23);
  });

  it('breaks the line where a temperature is missing', () => {
    const hours = hoursForDate(forecast.hourly, '2026-12-16').map((hour, i) =>
      i === 5 ? { ...hour, temperature: null } : hour
    );
    const { container } = render(<HourlyForecast hours={hours} title="Hourly" />);
    const d = container.querySelector('.hourly-chart__line')?.getAttribute('d') ?? '';
    expect(d.match(/M/g)).toHaveLength(2);
  });

  it('renders nothing without hours', () => {
    const { container } = render(<HourlyForecast hours={[]} title="Hourly" />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('DayDetailsCard hourly disclosure', () => {
  it('shows and hides the day’s hourly forecast', async () => {
    const day = forecast.daily[1];
    if (!day) throw new Error('fixture day missing');
    render(
      <DayDetailsCard
        day={day}
        today="2026-12-15"
        hours={hoursForDate(forecast.hourly, day.date)}
      />
    );

    const toggle = screen.getByRole('button', { name: 'Show hourly forecast' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('heading', { name: /hourly forecast, tomorrow/i })).toBeNull();

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAccessibleName('Hide hourly forecast');
    const heading = screen.getByRole('heading', { level: 4, name: 'Hourly forecast, Tomorrow' });
    expect(heading).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(24);
  });
});
