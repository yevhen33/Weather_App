import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ErrorState } from '../ErrorState/ErrorState';
import { renderWithProviders } from '../../test/utils';
import { LANGUAGE_STORAGE_KEY, useLanguageStore } from '../../store/languageStore';
import { useApplyLanguage } from '../../hooks/useApplyLanguage';

function Harness() {
  useApplyLanguage();
  return (
    <>
      <LanguageSwitcher />
      <ErrorState message="-" onRetry={() => {}} />
    </>
  );
}

describe('LanguageSwitcher', () => {
  it('switches the UI language without a reload and keeps <html lang> in sync', async () => {
    renderWithProviders(<Harness />);
    const english = screen.getByRole('button', { name: 'English' });
    const russian = screen.getByRole('button', { name: 'Русский' });
    expect(english).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');

    await userEvent.click(russian);

    // The dictionary is loaded before the switch, so the change lands asynchronously.
    expect(await screen.findByRole('button', { name: 'Попробовать снова' })).toBeInTheDocument();
    expect(russian).toHaveAttribute('aria-pressed', 'true');
    expect(english).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('group', { name: 'Язык' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('ru');
    expect(useLanguageStore.getState().language).toBe('ru');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toContain('"ru"');
  });

  it('labels each option in its own language', () => {
    renderWithProviders(<LanguageSwitcher />);
    expect(screen.getByRole('button', { name: 'Русский' })).toHaveAttribute('lang', 'ru');
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('lang', 'en');
  });
});
