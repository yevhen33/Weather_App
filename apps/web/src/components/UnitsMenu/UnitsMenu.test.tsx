import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UnitsMenu } from './UnitsMenu';
import { WeatherView } from '../WeatherView/WeatherView';
import { useUnitsStore } from '../../store/unitsStore';
import { callsTo, jsonResponse, mockFetch, renderWithProviders } from '../../test/utils';
import { kyivPlace, makeForecastResponse } from '../../test/fixtures';

afterEach(() => vi.unstubAllGlobals());

describe('UnitsMenu', () => {
  it('opens a popover with radio groups and closes on Escape, returning focus', async () => {
    renderWithProviders(<UnitsMenu />);
    const toggle = screen.getByRole('button', { name: 'Units: °C, m/s' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('group', { name: 'Temperature' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '°C' })).toBeChecked();

    await userEvent.click(screen.getByRole('radio', { name: 'km/h' }));
    expect(useUnitsStore.getState().windSpeed).toBe('kmh');
    expect(toggle).toHaveAccessibleName('Units: °C, km/h');

    await userEvent.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('closes when clicking outside', async () => {
    renderWithProviders(
      <>
        <UnitsMenu />
        <p>Outside</p>
      </>
    );
    await userEvent.click(screen.getByRole('button', { name: /units/i }));
    await userEvent.click(screen.getByText('Outside'));
    expect(screen.getByRole('button', { name: /units/i })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('refetches the forecast in the new units and shows the new labels', async () => {
    const fetchMock = mockFetch({ 'v1/forecast': () => jsonResponse(makeForecastResponse(3)) });
    renderWithProviders(
      <>
        <UnitsMenu />
        <WeatherView place={kyivPlace} days={3} />
      </>
    );
    await screen.findByRole('heading', { name: 'Kyiv' });
    expect(screen.getByTestId('current-temp')).toHaveTextContent('°C');

    await userEvent.click(screen.getByRole('button', { name: /units/i }));
    await userEvent.click(screen.getByRole('radio', { name: '°F' }));
    await userEvent.click(screen.getByRole('radio', { name: 'mph' }));

    await vi.waitFor(() => {
      const url = callsTo(fetchMock, 'v1/forecast').at(-1);
      expect(url?.searchParams.get('temperature_unit')).toBe('fahrenheit');
      expect(url?.searchParams.get('wind_speed_unit')).toBe('mph');
    });
    expect(await screen.findByText(/1\.8 mph WNW/)).toBeInTheDocument();
    expect(screen.getByTestId('current-temp')).toHaveTextContent('°F');
    expect(screen.getByTestId('current-temp')).toHaveTextContent('degrees Fahrenheit');
  });
});
