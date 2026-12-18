import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox } from './Checkbox.tsx';

it('is toggled by its label and describes its error', async () => {
  render(<Checkbox label="I agree" error="Required" />);
  const checkbox = screen.getByRole('checkbox', { name: 'I agree' });
  expect(checkbox).toHaveAccessibleDescription('Required');
  expect(checkbox).toHaveAttribute('aria-invalid', 'true');
  await userEvent.click(screen.getByText('I agree'));
  expect(checkbox).toBeChecked();
});
