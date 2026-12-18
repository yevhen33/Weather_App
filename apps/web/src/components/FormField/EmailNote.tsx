import type { ReactElement } from 'react';
import { Link } from 'react-router';
import { TEXT_LINK } from '@skyhood/ui';
import { usePageT } from '../../i18n/pages';

/** Says up front where the form goes. */
export function EmailNote(): ReactElement {
  const t = usePageT();
  return (
    <p className="text-sm text-text-secondary">
      {t.forms.emailNoteBefore}
      <Link to="/privacy" className={TEXT_LINK}>
        {t.forms.emailNoteLink}
      </Link>
      {t.forms.emailNoteAfter}
    </p>
  );
}
