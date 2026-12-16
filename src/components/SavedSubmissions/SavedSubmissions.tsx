import { useEffect, useRef, useState, type ReactElement } from 'react';
import { clearSubmissions, countSubmissions } from '../../lib/submissions';
import { Button } from '../Button/Button';
import './SavedSubmissions.scss';
import { reportError } from '../../lib/monitoring';

type ClearStatus = 'idle' | 'cleared' | 'error';

function safeCount(): number {
  try {
    return countSubmissions();
  } catch (error) {
    // Storage can be disabled entirely (e.g. blocked site data); nothing to show then.
    console.warn('Could not read saved submissions', error);
    return 0;
  }
}

/** Shows how many form submissions are kept in this browser and lets the user delete them. */
export function SavedSubmissions(): ReactElement {
  const [count, setCount] = useState(safeCount);
  const [status, setStatus] = useState<ClearStatus>('idle');
  const statusRef = useRef<HTMLParagraphElement>(null);

  // The delete button disappears after a successful clear; keep keyboard focus nearby.
  useEffect(() => {
    if (status !== 'idle') statusRef.current?.focus();
  }, [status]);

  const handleClear = () => {
    try {
      clearSubmissions();
      setCount(0);
      setStatus('cleared');
    } catch (error) {
      reportError('Failed to clear saved submissions', error);
      setStatus('error');
    }
  };

  return (
    <div className="saved-submissions">
      {count > 0 ? (
        <>
          <p>
            This browser currently holds {count} saved {count === 1 ? 'submission' : 'submissions'}.
          </p>
          <div>
            <Button variant="secondary" onClick={handleClear}>
              Delete my saved submissions
            </Button>
          </div>
        </>
      ) : (
        status === 'idle' && <p>There are no saved submissions in this browser.</p>
      )}
      <p role="status" ref={statusRef} tabIndex={-1}>
        {status === 'cleared' && 'Your saved submissions have been deleted.'}
        {status === 'error' &&
          'Could not delete your submissions. Please clear site data in your browser.'}
      </p>
    </div>
  );
}
