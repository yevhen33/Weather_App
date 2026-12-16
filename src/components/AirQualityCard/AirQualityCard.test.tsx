import { screen, within } from '@testing-library/react';
import { AirQualityCard } from './AirQualityCard';
import { useUnitsStore } from '../../store/unitsStore';
import { jsonResponse, mockFetch, renderWithProviders } from '../../test/utils';
import { kyivPlace, makeAirQualityResponse } from '../../test/fixtures';

afterEach(() => vi.unstubAllGlobals());

const card = () => screen.getByRole('region', { name: 'Air quality' });

describe('AirQualityCard', () => {
  it('shows the European index, pollutants and significant pollen', async () => {
    mockFetch({
      'air-quality': () =>
        jsonResponse(makeAirQualityResponse({ birch_pollen: 120, grass_pollen: 0.2 }))
    });
    renderWithProviders(<AirQualityCard place={kyivPlace} />);

    expect(await screen.findByText('34')).toBeInTheDocument();
    expect(within(card()).getByText('Fair')).toBeInTheDocument();
    expect(within(card()).getByText('European AQI')).toBeInTheDocument();
    expect(within(card()).getByText('12 μg/m³')).toBeInTheDocument();

    const pollen = within(card()).getByRole('heading', { name: 'Pollen' }).parentElement;
    expect(pollen).toHaveTextContent('Birch');
    expect(pollen).toHaveTextContent('High');
    expect(pollen).not.toHaveTextContent('Grass');
  });

  it('uses the US EPA scale with Fahrenheit and hides pollen where it is not modelled', async () => {
    useUnitsStore.setState({ temperature: 'fahrenheit' });
    mockFetch({ 'air-quality': () => jsonResponse(makeAirQualityResponse()) });
    renderWithProviders(<AirQualityCard place={kyivPlace} />);

    expect(await screen.findByText('61')).toBeInTheDocument();
    expect(within(card()).getByText('Moderate')).toBeInTheDocument();
    expect(within(card()).getByText('US AQI (EPA)')).toBeInTheDocument();
    expect(within(card()).queryByRole('heading', { name: 'Pollen' })).not.toBeInTheDocument();
  });

  it('says when there is no significant pollen', async () => {
    mockFetch({
      'air-quality': () => jsonResponse(makeAirQualityResponse({ birch_pollen: 0 }))
    });
    renderWithProviders(<AirQualityCard place={kyivPlace} />);
    expect(await screen.findByText('No significant pollen right now.')).toBeInTheDocument();
  });

  it('fails quietly when the air-quality API is down', async () => {
    mockFetch({ 'air-quality': () => new Response('nope', { status: 503 }) });
    renderWithProviders(<AirQualityCard place={kyivPlace} />);
    expect(
      await screen.findByText('Air quality data is unavailable right now.')
    ).toBeInTheDocument();
  });
});
