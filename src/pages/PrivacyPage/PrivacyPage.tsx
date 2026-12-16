import type { ReactElement } from 'react';
import {
  MAX_SUBMISSIONS_PER_KEY,
  SUBMISSION_MAX_AGE_DAYS,
  SUBMISSIONS_STORAGE_PREFIX
} from '../../lib/submissions';
import { SavedSubmissions } from '../../components/SavedSubmissions/SavedSubmissions';
import { COORDINATE_PRECISION } from '../../lib/geolocation';
import { THEME_STORAGE_KEY } from '../../store/themeStore';
import { UNITS_STORAGE_KEY } from '../../store/unitsStore';
import { PLACES_STORAGE_KEY } from '../../store/placesStore';
import { QUERY_CACHE_STORAGE_KEY } from '../../app/queryClient';
import { isMonitoringEnabled } from '../../lib/monitoring';
import './PrivacyPage.scss';
import { usePageMeta } from '../../hooks/usePageMeta';
import { STATIC_PAGES } from '../../config/pageHead';

interface ThirdParty {
  name: string;
  href: string;
  data: string;
}

const MONITORING_SERVICE: ThirdParty = {
  name: 'Sentry',
  href: 'https://sentry.io/privacy/',
  data: 'error reports (what failed, the page path, browser and OS) and page-speed metrics for a sample of visits. No form data, location, search text, cookies or IP address is included'
};

const THIRD_PARTIES: ThirdParty[] = [
  {
    name: 'Open-Meteo',
    href: 'https://open-meteo.com/en/terms',
    data: 'the coordinates of the place you are viewing (to get the forecast and air quality) and the text you type into city search'
  },
  {
    name: 'BigDataCloud',
    href: 'https://www.bigdatacloud.com/privacy-and-cookie-policy',
    data: 'your approximate coordinates, only if you allow location access, to show the name of your city'
  },
  // Only in builds with error reporting configured (VITE_SENTRY_DSN).
  ...(isMonitoringEnabled() ? [MONITORING_SERVICE] : [])
];

const STORED_KEYS = [
  { key: THEME_STORAGE_KEY, purpose: 'your light / dark / system theme choice' },
  { key: UNITS_STORAGE_KEY, purpose: 'your temperature, wind and precipitation units' },
  { key: PLACES_STORAGE_KEY, purpose: 'your favorite and recently viewed cities' },
  {
    key: QUERY_CACHE_STORAGE_KEY,
    purpose:
      'the last forecasts and air-quality data you viewed (up to 24 hours), so they open instantly and offline'
  },
  {
    key: `${SUBMISSIONS_STORAGE_PREFIX}feedback`,
    purpose: 'feedback you sent from the Contacts page (name, email, rating, message)'
  },
  {
    key: `${SUBMISSIONS_STORAGE_PREFIX}ideas`,
    purpose: 'ideas you sent from the About page (name and idea)'
  }
] as const;

export default function PrivacyPage(): ReactElement {
  usePageMeta(STATIC_PAGES['/privacy'].title, STATIC_PAGES['/privacy'].description);
  return (
    <div className="page privacy">
      <h1 className="page__title">Privacy</h1>
      <p className="page__lead">
        Weather App has no accounts, no cookies, no analytics and no server of its own that stores
        your data. Here is exactly what leaves your browser and what stays in it.
      </p>

      <section className="privacy__section card" aria-labelledby="privacy-location">
        <h2 id="privacy-location">Your location</h2>
        <p>
          The Home page asks your browser for your location. If you allow it, the coordinates are
          rounded to {COORDINATE_PRECISION} decimal places (about 1 km) before they are used, so
          your exact position never leaves your device. If you deny access, we show Kyiv instead.
        </p>
      </section>

      <section className="privacy__section card" aria-labelledby="privacy-third-parties">
        <h2 id="privacy-third-parties">Services we call</h2>
        <p>Your browser talks to these services directly. They also see your IP address.</p>
        <ul>
          {THIRD_PARTIES.map(service => (
            <li key={service.name}>
              <a href={service.href} target="_blank" rel="noreferrer">
                {service.name}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              : {service.data}.
            </li>
          ))}
        </ul>
        <p>The hosting provider that serves this site may keep standard access logs.</p>
      </section>

      <section className="privacy__section card" aria-labelledby="privacy-storage">
        <h2 id="privacy-storage">What is stored in your browser</h2>
        <p>
          These items are saved in your browser&apos;s <code>localStorage</code>. They are never
          sent anywhere:
        </p>
        <ul>
          {STORED_KEYS.map(item => (
            <li key={item.key}>
              <code>{item.key}</code>: {item.purpose}
            </li>
          ))}
        </ul>
        <p>
          Form submissions are kept only on this device, at most {MAX_SUBMISSIONS_PER_KEY} per form
          and for {SUBMISSION_MAX_AGE_DAYS} days. You can delete them here, or remove everything by
          clearing this site&apos;s data in your browser settings.
        </p>
        <SavedSubmissions />
      </section>
    </div>
  );
}
