import { render, screen } from '@testing-library/react';
import { IconButton } from './IconButton.tsx';

describe('IconButton', () => {
  it('has a name and does not submit forms', () => {
    render(<IconButton label="Close">×</IconButton>);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('title', 'Close');
  });
});
