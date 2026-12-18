import { act, render, screen } from '@testing-library/react';
import { onlineManager } from '@tanstack/react-query';
import { OfflineNotice } from './OfflineNotice';

describe('OfflineNotice', () => {
  it('appears while offline and disappears when the connection returns', () => {
    render(<OfflineNotice />);
    const banner = screen.getByRole('status', { hidden: true });
    expect(banner).not.toBeVisible();

    act(() => onlineManager.setOnline(false));
    expect(banner).toBeVisible();
    expect(banner).toHaveTextContent(/you're offline/i);

    act(() => onlineManager.setOnline(true));
    expect(banner).not.toBeVisible();
  });

  it('follows the browser online/offline events', () => {
    render(<OfflineNotice />);
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByRole('status')).toHaveTextContent(/you're offline/i);
  });
});
