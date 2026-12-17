import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FeedbackForm } from './FeedbackForm';
import { readSubmissions } from '../../lib/submissions';
import { renderWithProviders } from '../../test/utils';
import { act } from '@testing-library/react';
import { useLanguageStore } from '../../store/languageStore';

async function fillValidForm() {
  await userEvent.type(screen.getByLabelText(/full name/i), 'Yevhen');
  await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
  await userEvent.selectOptions(screen.getByLabelText(/rate the app/i), 'good');
  await userEvent.type(screen.getByLabelText(/your message/i), 'Great forecast, thanks!');
  await userEvent.click(screen.getByRole('checkbox', { name: /privacy policy/i }));
}

describe('FeedbackForm', () => {
  it('shows accessible validation errors for an empty form', async () => {
    renderWithProviders(<FeedbackForm />);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    const name = screen.getByLabelText(/full name/i);
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('Please enter at least 2 characters');
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Please choose a rating')).toBeInTheDocument();
    expect(screen.getByText('You need to accept the privacy policy')).toBeInTheDocument();
    expect(readSubmissions('feedback')).toHaveLength(0);
    expect(name).toHaveFocus();
  });

  it('validates the email format and the optional message length', async () => {
    renderWithProviders(<FeedbackForm />);

    await userEvent.type(screen.getByLabelText(/email/i), 'not-an-email');
    await userEvent.type(screen.getByLabelText(/your message/i), 'short');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Message should be at least 10 characters')).toBeInTheDocument();
  });

  it('saves a valid submission, trims values and resets the form', async () => {
    renderWithProviders(<FeedbackForm />);
    await fillValidForm();
    await userEvent.type(screen.getByLabelText(/full name/i), '  ');

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText(/thank you/i)).toBeInTheDocument();
    const [saved] = readSubmissions('feedback');
    expect(saved?.values).toEqual({
      name: 'Yevhen',
      email: 'test@example.com',
      rating: 'good',
      message: 'Great forecast, thanks!',
      terms: true
    });
    expect(screen.getByLabelText(/full name/i)).toHaveValue('');
  });

  it('reports storage failures instead of failing silently', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    renderWithProviders(<FeedbackForm />);
    await fillValidForm();

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText(/could not save your feedback/i)).toBeInTheDocument();
  });

  it('translates validation errors already on screen when the language changes', async () => {
    renderWithProviders(<FeedbackForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Email is required')).toBeInTheDocument();

    act(() => useLanguageStore.setState({ language: 'ru' }));

    expect(screen.getByText('Укажите email')).toBeInTheDocument();
    expect(screen.getByLabelText(/имя и фамилия/i)).toHaveAccessibleDescription(
      'Введите не меньше 2 символов'
    );
    expect(screen.getByRole('button', { name: 'Сохранить' })).toBeInTheDocument();
  });

  it('links the consent checkbox to our own privacy page', () => {
    renderWithProviders(<FeedbackForm />);
    expect(screen.getByRole('link', { name: 'privacy policy' })).toHaveAttribute(
      'href',
      '/privacy'
    );
  });
});
