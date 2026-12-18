import type { ReactElement } from 'react';
import { Link } from 'react-router';
import { useT } from '../../i18n';

/** Says up front where the form goes. */
export function EmailNote(): ReactElement {
  const t = useT();
  return (
    <p className="form__note">
      {t.forms.emailNoteBefore}
      <Link to="/privacy">{t.forms.emailNoteLink}</Link>
      {t.forms.emailNoteAfter}
    </p>
  );
}
