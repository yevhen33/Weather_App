import { render, screen } from '@testing-library/react';
import { WeatherIcon } from './WeatherIcon';

describe('WeatherIcon', () => {
  it.each([
    [0, 'clear', 'Clear sky'],
    [2, 'partly-cloudy', 'Partly cloudy'],
    [3, 'cloudy', 'Overcast'],
    [45, 'fog', 'Fog'],
    [53, 'drizzle', 'Drizzle'],
    [63, 'rain', 'Rain'],
    [73, 'snow', 'Snowfall'],
    [95, 'thunderstorm', 'Thunderstorm']
  ])('renders code %s as a labelled %s icon', (code, kind, label) => {
    render(<WeatherIcon code={code} />);
    const icon = screen.getByRole('img', { name: label });
    expect(icon).toHaveAttribute('data-icon', kind);
    expect(icon.childElementCount).toBeGreaterThan(0);
  });

  it('draws a moon instead of a sun at night', () => {
    const { container, rerender } = render(<WeatherIcon code={0} isDay />);
    expect(container.querySelector('.weather-icon__sun')).toBeInTheDocument();

    rerender(<WeatherIcon code={0} isDay={false} />);
    expect(container.querySelector('.weather-icon__moon')).toBeInTheDocument();
    expect(container.querySelector('.weather-icon__sun')).not.toBeInTheDocument();
  });
});
