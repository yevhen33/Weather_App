import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UpdatePrompt } from './UpdatePrompt';
import { useServiceWorkerUpdate } from './useServiceWorkerUpdate';

vi.mock('./useServiceWorkerUpdate', () => ({ useServiceWorkerUpdate: vi.fn() }));

const mockedHook = vi.mocked(useServiceWorkerUpdate);

describe('UpdatePrompt', () => {
  it('renders nothing while no update is waiting', () => {
    mockedHook.mockReturnValue({ updateAvailable: false, applyUpdate: vi.fn(), dismiss: vi.fn() });
    const { container } = render(<UpdatePrompt />);
    expect(container).toBeEmptyDOMElement();
  });

  it('announces a waiting update and lets the user reload or postpone', async () => {
    const applyUpdate = vi.fn();
    const dismiss = vi.fn();
    mockedHook.mockReturnValue({ updateAvailable: true, applyUpdate, dismiss });
    render(<UpdatePrompt />);

    expect(screen.getByRole('status')).toHaveTextContent('A new version of the app is available.');
    await userEvent.click(screen.getByRole('button', { name: 'Reload' }));
    expect(applyUpdate).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Later' }));
    expect(dismiss).toHaveBeenCalled();
  });
});
