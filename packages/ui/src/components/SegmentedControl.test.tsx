import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SegmentedControl } from './SegmentedControl.tsx';

function Harness() {
  const [value, setValue] = useState<'light' | 'dark'>('light');
  return (
    <SegmentedControl
      legend="Theme"
      value={value}
      onChange={setValue}
      options={[
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Тёмная', lang: 'ru' }
      ]}
    />
  );
}

describe('SegmentedControl', () => {
  it('is a named group of radio buttons with one checked', async () => {
    render(<Harness />);
    expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Light' })).toBeChecked();

    await userEvent.click(screen.getByText('Тёмная'));

    expect(screen.getByRole('radio', { name: 'Тёмная' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Light' })).not.toBeChecked();
  });

  it('marks the language of a label', () => {
    render(<Harness />);
    expect(screen.getByText('Тёмная')).toHaveAttribute('lang', 'ru');
  });
});
