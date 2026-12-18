import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeSwitcher } from './ThemeSwitcher';
import { useThemeStore } from '../../store/themeStore';

afterEach(() => act(() => useThemeStore.setState({ mode: 'system' })));

describe('ThemeSwitcher', () => {
  it('marks the current mode as pressed and switches on click', async () => {
    render(<ThemeSwitcher />);

    expect(screen.getByRole('button', { name: 'System theme' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    await userEvent.click(screen.getByRole('button', { name: 'Dark theme' }));

    expect(useThemeStore.getState().mode).toBe('dark');
    expect(screen.getByRole('button', { name: 'Dark theme' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'System theme' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });
});
