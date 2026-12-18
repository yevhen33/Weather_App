import type { ReactElement } from 'react';
import { Card, TEXT_LINK } from '@skyhood/ui';
import { useT } from '../../i18n';
import { usePageT } from '../../i18n/pages';
import type { Enso } from '../../lib/newsSchema';

/** The state of the Pacific, which shifts the weather of the whole world for months. */
export function EnsoCard({ enso }: { enso: Enso }): ReactElement {
  const t = useT();
  const text = usePageT().news.enso;
  const { phase, stage } = enso;
  const issued = new Date(`${enso.issued}T00:00:00Z`).toLocaleDateString(t.locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  });
  return (
    <Card title={text.title}>
      <p className="mt-3 text-xl">
        {phase === 'neutral' ? text.neutral : text[stage ?? 'active'][phase]}
      </p>
      <p className="mt-2 text-sm text-text-secondary">{text.effects[phase]}</p>
      <p className="mt-3 text-sm">
        <a href={enso.url} target="_blank" rel="noreferrer" className={TEXT_LINK}>
          {text.report(issued)}
          <span className="sr-only">{t.common.opensInNewTab}</span>
        </a>
      </p>
    </Card>
  );
}
