import type { ReactElement } from 'react';
import { NEW_ISSUE_URL } from '../../config/project';

/** Forms only save to localStorage: say so up front, and where to actually reach the author. */
export function LocalSaveNote(): ReactElement {
  return (
    <p className="form__note">
      This is saved only in your browser, and nothing is sent to us. To reach the author,{' '}
      <a href={NEW_ISSUE_URL} target="_blank" rel="noreferrer">
        open an issue on GitHub
      </a>
      .
    </p>
  );
}
