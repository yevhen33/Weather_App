import { screen, within } from '@testing-library/react';
import { AirCard } from './AirCard';
import { useUnitsStore } from '../../store/unitsStore';
import { jsonResponse, mockFetch, renderWithProviders } from '../../test/utils';
import { kyivPlace, makeAirQualityResponse } from '../../test/fixtures';

afterEach(() => vi.unstubAllGlobals());

const card = () => screen.getByRole('region', { name: 'Air' });

describe('AirCard', () => {
  it('shows the European index, pollutants and significant pollen', async () => {
    mockFetch({
      'air-quality': () =>
        jsonResponse(makeAirQualityResponse({ birch_pollen: 120, grass_pollen: 0.2 }))
    });
    renderWithProviders(<AirCard place={kyivPlace} />);

    expect(await screen.findByText('34')).toBeInTheDocument();
    expect(within(card()).getByText('Fair')).toBeInTheDocument();
    expect(within(card()).getByText('European index')).toBeInTheDocument();
    expect(within(card()).getByText('Good for walks and sports outside')).toBeInTheDocument();
    expect(within(card()).getByText('PM2.5').nextElementSibling).toHaveTextContent('12 μg/m³');

    const pollen = within(card()).getByRole('heading', { name: 'Pollen' }).parentElement;
    expect(pollen).toHaveTextContent('Birch');
    expect(pollen).toHaveTextContent('high');
    expect(pollen).not.toHaveTextContent('Grass');
  });

  it('uses the US EPA scale with Fahrenheit and hides pollen where it is not modelled', async () => {
    useUnitsStore.setState({ temperature: 'fahrenheit' });
    mockFetch({ 'air-quality': () => jsonResponse(makeAirQualityResponse()) });
    renderWithProviders(<AirCard place={kyivPlace} />);

    expect(await screen.findByText('61')).toBeInTheDocument();
    expect(within(card()).getByText('Moderate')).toBeInTheDocument();
    expect(within(card()).getByText('US index')).toBeInTheDocument();
    expect(within(card()).queryByRole('heading', { name: 'Pollen' })).not.toBeInTheDocument();
  });

  it('says when there is no significant pollen', async () => {
    mockFetch({
      'air-quality': () => jsonResponse(makeAirQualityResponse({ birch_pollen: 0 }))
    });
    renderWithProviders(<AirCard place={kyivPlace} />);
    expect(await screen.findByText('None now')).toBeInTheDocument();
  });

  it('fails quietly when the air-quality API is down', async () => {
    mockFetch({ 'air-quality': () => new Response('nope', { status: 503 }) });
    renderWithProviders(<AirCard place={kyivPlace} />);
    expect(
      await screen.findByText('Air quality data is unavailable right now.')
    ).toBeInTheDocument();
  });
});
