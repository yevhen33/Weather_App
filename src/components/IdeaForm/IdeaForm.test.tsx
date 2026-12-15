import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IdeaForm } from './IdeaForm';
import { readSubmissions } from '../../lib/submissions';

describe('IdeaForm', () => {
  it('keeps the submit button disabled until the form is valid', async () => {
    render(<IdeaForm />);
    const submit = screen.getByRole('button', { name: /send/i });
    expect(submit).toBeDisabled();

    await userEvent.type(screen.getByLabelText(/full name/i), 'Ann');
    await userEvent.type(screen.getByLabelText(/your idea/i), 'Add hourly forecast');

    expect(submit).toBeEnabled();
  });

  it('allows spaces while typing and saves trimmed values', async () => {
    render(<IdeaForm />);

    await userEvent.type(screen.getByLabelText(/full name/i), ' Ann Lee ');
    await userEvent.type(screen.getByLabelText(/your idea/i), 'Add hourly forecast');
    expect(screen.getByLabelText(/full name/i)).toHaveValue(' Ann Lee ');

    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    expect(await screen.findByText(/we received your idea/i)).toBeInTheDocument();
    expect(readSubmissions('ideas')[0]?.values).toEqual({
      name: 'Ann Lee',
      idea: 'Add hourly forecast'
    });
    expect(screen.getByRole('button', { name: /send/i })).toBeDisabled();
  });
});
