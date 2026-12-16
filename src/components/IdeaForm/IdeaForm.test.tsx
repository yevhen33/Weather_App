import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IdeaForm } from './IdeaForm';
import { readSubmissions } from '../../lib/submissions';

describe('IdeaForm', () => {
  it('keeps submit focusable and explains what is missing on submit', async () => {
    render(<IdeaForm />);
    const submit = screen.getByRole('button', { name: 'Save' });
    expect(submit).toBeEnabled();

    await userEvent.click(submit);

    const name = screen.getByLabelText(/full name/i);
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('Please enter at least 2 characters');
    expect(screen.getByLabelText(/your idea/i)).toHaveAccessibleDescription(
      'Please enter at least 5 characters'
    );
    expect(name).toHaveFocus();
    expect(readSubmissions('ideas')).toEqual([]);
  });

  it('allows spaces while typing and saves trimmed values', async () => {
    render(<IdeaForm />);

    await userEvent.type(screen.getByLabelText(/full name/i), ' Ann Lee ');
    await userEvent.type(screen.getByLabelText(/your idea/i), 'Add hourly forecast');
    expect(screen.getByLabelText(/full name/i)).toHaveValue(' Ann Lee ');

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText(/your idea is saved in this browser/i)).toBeInTheDocument();
    expect(readSubmissions('ideas')[0]?.values).toEqual({
      name: 'Ann Lee',
      idea: 'Add hourly forecast'
    });
    expect(screen.getByLabelText(/full name/i)).toHaveValue('');
  });
});

describe('IdeaForm honesty', () => {
  it('says up front that ideas stay in this browser and links to GitHub issues', () => {
    render(<IdeaForm />);
    expect(
      screen.getByText(/saved only in your browser, and nothing is sent/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'open an issue on GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/yevhen33/Weather_App/issues/new'
    );
  });
});
