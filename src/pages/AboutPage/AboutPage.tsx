import type { FC, ReactElement, SVGProps } from 'react';
import { useNavigate } from 'react-router';
import ResultIllustration from '../../assets/images/result.svg?react';
import SecurityIllustration from '../../assets/images/security.svg?react';
import ToolIllustration from '../../assets/images/tool.svg?react';
import { ABOUT_FEATURES, type AboutIllustration } from '../../content/about';
import { Button } from '../../components/Button/Button';
import { IdeaForm } from '../../components/IdeaForm/IdeaForm';
import { SocialLinks } from '../../components/SocialLinks/SocialLinks';
import './AboutPage.scss';
import { usePageTitle } from '../../hooks/usePageTitle';

const ILLUSTRATIONS: Record<AboutIllustration, FC<SVGProps<SVGSVGElement>>> = {
  result: ResultIllustration,
  security: SecurityIllustration,
  tool: ToolIllustration
};

export default function AboutPage(): ReactElement {
  usePageTitle('About');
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
            const Illustration = ILLUSTRATIONS[feature.illustration];
            return (
              <li key={feature.title} className="about__feature card">
                <Illustration className="about__illustration" aria-hidden="true" />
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
