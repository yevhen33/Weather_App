import type { ReactElement } from 'react';
import { NEW_ISSUE_URL } from '../../config/project';
import { useT } from '../../i18n';

/** Forms only save to localStorage: say so up front, and where to actually reach the author. */
export function LocalSaveNote(): ReactElement {
  const t = useT();
  return (
    <p className="form__note">
      {t.forms.localNoteBefore}
      <a href={NEW_ISSUE_URL} target="_blank" rel="noreferrer">
        {t.forms.localNoteLink}
      </a>
      {t.forms.localNoteAfter}
    </p>
  );
}
