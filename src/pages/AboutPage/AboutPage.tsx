import type { ReactElement } from 'react';
import { useNavigate } from 'react-router';
// Static illustrations load as images, keeping their ~30 kB of SVG markup out of the JS chunk.
import resultUrl from '../../assets/images/result.svg';
import securityUrl from '../../assets/images/security.svg';
import toolUrl from '../../assets/images/tool.svg';
import { ABOUT_FEATURES, type AboutIllustration } from '../../content/about';
import { Button } from '../../components/Button/Button';
import { IdeaForm } from '../../components/IdeaForm/IdeaForm';
import { SocialLinks } from '../../components/SocialLinks/SocialLinks';
import './AboutPage.scss';
import { usePageMeta } from '../../hooks/usePageMeta';

const ILLUSTRATIONS: Record<AboutIllustration, string> = {
  result: resultUrl,
  security: securityUrl,
  tool: toolUrl
};

export default function AboutPage(): ReactElement {
  usePageMeta(
    'About',
    'What Weather App does, where its forecast data comes from and how it protects your privacy.'
  );
  const navigate = useNavigate();

  return (
    <div className="page about">
      <h1 className="page__title">About the app</h1>
      <p className="page__lead">
        Weather App shows the weather where you are right now and lets you check any city in the
        world. It started as a learning project and now runs on free, open weather data, so no API
        key is required.
      </p>

      <section aria-labelledby="why-title">
        <h2 id="why-title" className="about__subtitle text-gradient">
          Why choose us
        </h2>
        <ul className="about__features">
          {ABOUT_FEATURES.map(feature => {
            return (
              <li key={feature.title} className="about__feature card">
                <img
                  src={ILLUSTRATIONS[feature.illustration]}
                  className="about__illustration"
                  alt=""
                  width={120}
                  height={120}
                  loading="lazy"
                />
                <h3 className="about__feature-title">{feature.title}</h3>
                <p className="text-muted">{feature.text}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <IdeaForm />

      <div className="about__actions">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Go back
        </Button>
        <Button onClick={() => navigate('/')}>Go home</Button>
      </div>

      <SocialLinks />
    </div>
  );
}
