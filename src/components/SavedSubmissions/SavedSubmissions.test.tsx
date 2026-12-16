import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SavedSubmissions } from './SavedSubmissions';
import { countSubmissions, saveSubmission } from '../../lib/submissions';

describe('SavedSubmissions', () => {
  it('says so when nothing is stored', () => {
    render(<SavedSubmissions />);
    expect(screen.getByText(/no saved submissions/i)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('deletes stored submissions and announces it', async () => {
    saveSubmission('feedback', { name: 'Ann' });
    saveSubmission('ideas', { name: 'Bob' });
    render(<SavedSubmissions />);
    expect(screen.getByText(/holds 2 saved submissions/i)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /delete my saved submissions/i }));

    expect(countSubmissions()).toBe(0);
    expect(screen.getByRole('status')).toHaveTextContent(/have been deleted/i);
    expect(screen.getByRole('status')).toHaveFocus();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('reports a storage failure', async () => {
    saveSubmission('ideas', { name: 'Bob' });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<SavedSubmissions />);

    await userEvent.click(screen.getByRole('button', { name: /delete/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/could not delete/i);
    expect(error).toHaveBeenCalled();
  });
});
