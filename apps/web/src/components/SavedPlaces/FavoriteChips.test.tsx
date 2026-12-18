import { screen } from '@testing-library/react';
import { FavoriteChips } from './FavoriteChips';
import { usePlacesStore } from '../../store/placesStore';
import { jsonResponse, mockFetch, renderWithProviders } from '../../test/utils';
import { kyivPlace, lvivResult } from '../../test/fixtures';

const kyiv = { ...kyivPlace, id: 703448 };
const lviv = { id: lvivResult.id, name: 'Lviv', country: 'Ukraine', latitude: 49.8, longitude: 24 };

afterEach(() => vi.unstubAllGlobals());

describe('FavoriteChips', () => {
  it('renders nothing without favorites and asks for nothing', () => {
    const fetchMock = mockFetch({});
    const { container } = renderWithProviders(<FavoriteChips />);
    expect(container).toBeEmptyDOMElement();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('links to favorites, with temperatures matched by city, and marks the open one', async () => {
    usePlacesStore.setState({ favorites: [lviv, kyiv] });
    // The request is sorted by id: Lviv (702550) comes before Kyiv (703448).
    const fetchMock = mockFetch({
      'v1/forecast': () =>
        jsonResponse([{ current: { temperature_2m: 3 } }, { current: { temperature_2m: 1 } }])
    });
    renderWithProviders(<FavoriteChips activeId={kyiv.id} />);

    const active = await screen.findByRole('link', { name: 'Kyiv 1°' });
    expect(active).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Lviv 3°' })).not.toHaveAttribute('aria-current');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
