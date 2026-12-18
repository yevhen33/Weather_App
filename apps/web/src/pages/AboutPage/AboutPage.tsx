import type { ReactElement } from 'react';
import { CARD, classNames } from '@skyhood/ui';
import { IdeaForm } from '../../components/IdeaForm/IdeaForm';
import { TextPage } from '../../components/TextPage/TextPage';
import { usePageMeta } from '../../hooks/usePageMeta';
import { usePageT } from '../../i18n/pages';
import { isMonitoringEnabled } from '../../lib/monitoring';

const FEATURES = ['result', 'security', 'tool'] as const;

export default function AboutPage(): ReactElement {
  const text = usePageT().about;
  usePageMeta(text.meta.title, text.meta.description);

  return (
    <TextPage title={text.title} lead={text.lead}>
      <ul
        className={classNames(
          CARD,
          'grid divide-y divide-border lg:grid-cols-3 lg:divide-x lg:divide-y-0'
        )}>
        {FEATURES.map(feature => (
          <li key={feature} className="grid content-start gap-2 p-5 md:p-8">
            <h2 className="text-lg font-medium">{text.features[feature].title}</h2>
            <p className="text-sm text-text-secondary">
              {/* Error reports are mentioned only in builds that send them. */}
              {feature === 'security' && isMonitoringEnabled()
                ? text.features.security.textWithMonitoring
                : text.features[feature].text}
            </p>
          </li>
        ))}
      </ul>

      <IdeaForm />
    </TextPage>
  );
}
