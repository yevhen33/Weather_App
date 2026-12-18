import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SavedPlaces, FavoriteLinks } from './SavedPlaces';
import { usePlacesStore } from '../../store/placesStore';
import CityPage from '../../pages/CityPage/CityPage';
import { jsonResponse, mockFetch, renderWithProviders } from '../../test/utils';
import { kyivPlace, kyivResult, lvivResult, makeForecastResponse } from '../../test/fixtures';

const kyiv = { ...kyivPlace, id: 703448 };
const lviv = { id: lvivResult.id, name: 'Lviv', country: 'Ukraine', latitude: 49.8, longitude: 24 };

afterEach(() => vi.unstubAllGlobals());

describe('SavedPlaces', () => {
  it('renders nothing when there is nothing saved', () => {
    const { container } = renderWithProviders(<SavedPlaces />);
    expect(container).toBeEmptyDOMElement();
  });

  it('lists favorites with working reorder and remove buttons', async () => {
    usePlacesStore.setState({ favorites: [kyiv, lviv] });
    renderWithProviders(<SavedPlaces />);

    const favorites = screen.getByRole('region', { name: 'Favorites' });
    expect(within(favorites).getByRole('link', { name: /Kyiv/ })).toHaveAttribute(
      'href',
      '/search/703448'
    );
    expect(screen.getByRole('button', { name: 'Move Kyiv up' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );

    await userEvent.click(screen.getByRole('button', { name: 'Move Lviv up' }));
    expect(usePlacesStore.getState().favorites.map(p => p.name)).toEqual(['Lviv', 'Kyiv']);

    await userEvent.click(screen.getByRole('button', { name: 'Remove Kyiv from favorites' }));
    expect(usePlacesStore.getState().favorites.map(p => p.name)).toEqual(['Lviv']);
  });

  it('lists recent cities and clears them', async () => {
    usePlacesStore.setState({ recents: [lviv] });
    renderWithProviders(<SavedPlaces />);

    expect(screen.getByRole('link', { name: 'Lviv, Ukraine' })).toHaveAttribute(
      'href',
      `/search/${lviv.id}`
    );
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(usePlacesStore.getState().recents).toEqual([]);
  });

  it('shows favorite quick links on Home', () => {
    usePlacesStore.setState({ favorites: [kyiv] });
    renderWithProviders(<FavoriteLinks />);
    expect(
      within(screen.getByRole('navigation', { name: 'Favorite cities' })).getByRole('link', {
        name: 'Kyiv'
      })
    ).toBeInTheDocument();
  });
});

describe('CityPage favorites and recents', () => {
  it('records the visit and toggles the favorite', async () => {
    mockFetch({
      'v1/get?id=703448': () => jsonResponse(kyivResult),
      'v1/forecast': () => jsonResponse(makeForecastResponse(7))
    });
    renderWithProviders(<CityPage />, { route: '/search/703448', path: '/search/:id' });

    const favorite = await screen.findByRole('button', { name: 'Favorite' });
    expect(favorite).toHaveAttribute('aria-pressed', 'false');
    expect(usePlacesStore.getState().recents.map(p => p.name)).toEqual(['Kyiv']);

    await userEvent.click(favorite);

    expect(favorite).toHaveAttribute('aria-pressed', 'true');
    expect(usePlacesStore.getState().favorites).toEqual([
      expect.objectContaining({ id: 703448, name: 'Kyiv' })
    ]);
  });
});
