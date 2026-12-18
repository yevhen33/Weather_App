import type { ReactElement } from 'react';
import { Link } from 'react-router';
import { COORDINATE_PRECISION } from '../../lib/geolocation';
import { THEME_STORAGE_KEY } from '../../store/themeStore';
import { UNITS_STORAGE_KEY } from '../../store/unitsStore';
import { PLACES_STORAGE_KEY } from '../../store/placesStore';
import { QUERY_CACHE_STORAGE_KEY } from '../../app/queryClient';
import { isMonitoringEnabled } from '../../lib/monitoring';
import './PrivacyPage.scss';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useT, type PageMessages } from '../../i18n';
import { usePageT } from '../../i18n/pages';
import { LANGUAGE_STORAGE_KEY } from '../../store/languageStore';

interface ThirdParty {
  id: keyof PageMessages['privacy']['services'];
  name: string;
  href: string;
}

const THIRD_PARTIES: ThirdParty[] = [
  { id: 'openMeteo', name: 'Open-Meteo', href: 'https://open-meteo.com/en/terms' },
  {
    id: 'bigDataCloud',
    name: 'BigDataCloud',
    href: 'https://www.bigdatacloud.com/privacy-and-cookie-policy'
  },
  // Only in builds with error reporting configured (VITE_SENTRY_DSN).
  ...(isMonitoringEnabled()
    ? [{ id: 'sentry', name: 'Sentry', href: 'https://sentry.io/privacy/' } as const]
    : [])
];

const STORED_KEYS: { key: string; purpose: keyof PageMessages['privacy']['stored'] }[] = [
  { key: THEME_STORAGE_KEY, purpose: 'theme' },
  { key: LANGUAGE_STORAGE_KEY, purpose: 'language' },
  { key: UNITS_STORAGE_KEY, purpose: 'units' },
  { key: PLACES_STORAGE_KEY, purpose: 'places' },
  { key: QUERY_CACHE_STORAGE_KEY, purpose: 'queryCache' }
];

export default function PrivacyPage(): ReactElement {
  const t = useT();
  const pageText = usePageT();
  const text = pageText.privacy;
  usePageMeta(text.meta.title, text.meta.description);
  return (
    <div className="page privacy">
      <h1 className="page__title">{text.title}</h1>
      <p className="page__lead">{text.lead}</p>

      <section className="privacy__section card" aria-labelledby="privacy-location">
        <h2 id="privacy-location">{text.locationTitle}</h2>
        <p>{text.locationText(COORDINATE_PRECISION)}</p>
      </section>

      <section className="privacy__section card" aria-labelledby="privacy-third-parties">
        <h2 id="privacy-third-parties">{text.servicesTitle}</h2>
        <p>{text.servicesIntro}</p>
        <ul>
          {THIRD_PARTIES.map(service => (
            <li key={service.id}>
              <a href={service.href} target="_blank" rel="noreferrer">
                {service.name}
                <span className="visually-hidden">{t.common.opensInNewTab}</span>
              </a>
              : {text.services[service.id]}.
            </li>
          ))}
        </ul>
        <p>{text.hostingLogs}</p>
      </section>

      <section className="privacy__section card" aria-labelledby="privacy-messages">
        <h2 id="privacy-messages">{text.messagesTitle}</h2>
        <p>{text.messagesContent}</p>
        <p>
          {text.messagesDeliveryBefore}
          <a href="https://resend.com/legal/privacy-policy" target="_blank" rel="noreferrer">
            Resend
            <span className="visually-hidden">{t.common.opensInNewTab}</span>
          </a>
          {text.messagesDeliveryAfter}
        </p>
        <p>
          {text.messagesDeletionBefore}
          <Link to="/contacts">{text.messagesDeletionLink}</Link>
          {text.messagesDeletionAfter}
        </p>
      </section>

      <section className="privacy__section card" aria-labelledby="privacy-storage">
        <h2 id="privacy-storage">{text.storageTitle}</h2>
        <p>
          {text.storageIntroBefore}
          <code>localStorage</code>
          {text.storageIntroAfter}
        </p>
        <ul>
          {STORED_KEYS.map(item => (
            <li key={item.key}>
              <code>{item.key}</code>: {text.stored[item.purpose]}
            </li>
          ))}
        </ul>
        <p>{text.clearStorage}</p>
      </section>
    </div>
  );
}
