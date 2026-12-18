import { screen } from '@testing-library/react';
import NotFoundPage from './NotFoundPage';
import { renderWithProviders } from '../../test/utils';

it('leads home, and back only when there is a page to go back to', () => {
  renderWithProviders(<NotFoundPage />);
  expect(screen.getByRole('link', { name: 'Go home' })).toHaveAttribute('href', '/');
  expect(screen.queryByRole('button', { name: 'Go back' })).not.toBeInTheDocument();
});
