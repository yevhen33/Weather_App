import { render, screen } from '@testing-library/react';
import { Card } from './Card.tsx';

it('is a region named by its title alone', () => {
  render(
    <Card title="Air" note="European index">
      34
    </Card>
  );
  expect(screen.getByRole('region', { name: 'Air' })).toHaveTextContent('European index');
  expect(screen.getByRole('heading', { level: 2, name: 'Air' })).toBeInTheDocument();
});
