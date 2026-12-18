import type { ReactElement } from 'react';
import { useNavigate } from 'react-router';
// Static illustrations load as images, keeping their ~30 kB of SVG markup out of the JS chunk.
import resultUrl from '../../assets/images/result.svg';
import securityUrl from '../../assets/images/security.svg';
import toolUrl from '../../assets/images/tool.svg';
import { ABOUT_FEATURES, type AboutIllustration } from '../../content/about';
import { Button } from '../../components/Button/Button';
import { IdeaForm } from '../../components/IdeaForm/IdeaForm';
import './AboutPage.scss';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useT } from '../../i18n';
import { usePageT } from '../../i18n/pages';
import { isMonitoringEnabled } from '../../lib/monitoring';

const ILLUSTRATIONS: Record<AboutIllustration, string> = {
  result: resultUrl,
  security: securityUrl,
  tool: toolUrl
};

export default function AboutPage(): ReactElement {
  const t = useT();
  const pageText = usePageT();
  const text = pageText.about;
  usePageMeta(text.meta.title, text.meta.description);
  const navigate = useNavigate();

  return (
    <div className="page about">
      <h1 className="page__title">{text.title}</h1>
      <p className="page__lead">{text.lead}</p>

      <section aria-labelledby="why-title">
        <h2 id="why-title" className="about__subtitle text-gradient">
          {text.whyTitle}
        </h2>
        <ul className="about__features">
          {ABOUT_FEATURES.map(feature => {
            const { title } = text.features[feature];
            // The privacy card mentions error reports only in builds that send them.
            const body =
              feature === 'security' && isMonitoringEnabled()
                ? text.features.security.textWithMonitoring
                : text.features[feature].text;
            return (
              <li key={feature} className="about__feature card">
                <img
                  src={ILLUSTRATIONS[feature]}
                  className="about__illustration"
                  alt=""
                  width={120}
                  height={120}
                  loading="lazy"
                />
                <h3 className="about__feature-title">{title}</h3>
                <p className="text-muted">{body}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <IdeaForm />

      <div className="about__actions">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          {t.common.goBack}
        </Button>
        <Button onClick={() => navigate('/')}>{t.common.goHome}</Button>
      </div>
    </div>
  );
}
