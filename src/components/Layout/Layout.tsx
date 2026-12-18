import { Suspense, useEffect, useRef, type ReactElement } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { APP_NAME } from '../../config/pageHead';
import { prefetchRoute } from '../../app/routeModules';
import { reportError } from '../../lib/monitoring';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { ThemeSwitcher } from '../ThemeSwitcher/ThemeSwitcher';
import { LanguageSwitcher } from '../LanguageSwitcher/LanguageSwitcher';
import { useT } from '../../i18n';
import { UnitsMenu } from '../UnitsMenu/UnitsMenu';
import { Spinner } from '../Spinner/Spinner';
import { ErrorState } from '../ErrorState/ErrorState';
import { OfflineBanner } from '../OfflineBanner/OfflineBanner';
import { toUserMessage } from '../../lib/errorMessages';
import { useRouteAnnouncerStore } from '../../store/routeAnnouncerStore';
import './Layout.scss';

const NAV_ITEMS = [
  { to: '/', key: 'home' },
  { to: '/search', key: 'search' },
  { to: '/about', key: 'about' },
  { to: '/contacts', key: 'contacts' }
] as const;

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return isActive ? 'site-nav__link site-nav__link--active' : 'site-nav__link';
}

export function Layout(): ReactElement {
  const t = useT();
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const previousPathRef = useRef(location.pathname);
  const announcement = useRouteAnnouncerStore(state => state.message);

  // After client-side navigation, move focus to the new content so keyboard and screen
  // reader users start there instead of on the link they clicked (WCAG 2.4.3).
  useEffect(() => {
    if (previousPathRef.current === location.pathname) return;
    previousPathRef.current = location.pathname;
    mainRef.current?.focus();
  }, [location.pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        {t.layout.skipToContent}
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="site-header__logo text-gradient">
            {APP_NAME}
          </Link>
          <nav className="site-nav" aria-label={t.layout.mainNav}>
            <ul className="site-nav__list">
              {NAV_ITEMS.map(item => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={navLinkClass}
                    end={item.to === '/'}
                    onPointerEnter={() => prefetchRoute(item.to)}
                    onFocus={() => prefetchRoute(item.to)}>
                    {t.layout.nav[item.key]}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="site-header__actions">
            <UnitsMenu />
            <LanguageSwitcher />
            <ThemeSwitcher />
          </div>
        </div>
      </header>
      <OfflineBanner />

      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
      <main id="main" ref={mainRef} className="container site-main" tabIndex={-1}>
        <QueryErrorResetBoundary>
          {({ reset }) => (
            <ErrorBoundary
              onReset={reset}
              resetKeys={[location.pathname]}
              onError={(error, info) =>
                reportError('Unhandled error in page', error, {
                  componentStack: info.componentStack
                })
              }
              fallbackRender={({ error, resetErrorBoundary }) => (
                <ErrorState message={toUserMessage(error, t)} onRetry={resetErrorBoundary} />
              )}>
              <Suspense fallback={<Spinner />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          )}
        </QueryErrorResetBoundary>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <span>
            {t.layout.copyright(new Date().getFullYear())} ·{' '}
            <Link to="/privacy">{t.layout.privacy}</Link>
          </span>
          <span>
            {t.layout.weatherDataBy}{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo.com
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}
