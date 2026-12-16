import { Suspense, type ReactElement } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { ThemeSwitcher } from '../ThemeSwitcher/ThemeSwitcher';
import { Spinner } from '../Spinner/Spinner';
import { ErrorState } from '../ErrorState/ErrorState';
import './Layout.scss';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/search', label: 'Search' },
  { to: '/about', label: 'About' },
  { to: '/contacts', label: 'Contacts' }
] as const;

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return isActive ? 'site-nav__link site-nav__link--active' : 'site-nav__link';
}

export function Layout(): ReactElement {
  const location = useLocation();

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="site-header__logo text-gradient">
            Weather
          </Link>
          <nav className="site-nav" aria-label="Main">
            <ul className="site-nav__list">
              {NAV_ITEMS.map(item => (
                <li key={item.to}>
                  <NavLink to={item.to} className={navLinkClass} end={item.to === '/'}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeSwitcher />
        </div>
      </header>

      <main id="main" className="container site-main" tabIndex={-1}>
        <QueryErrorResetBoundary>
          {({ reset }) => (
            <ErrorBoundary
              onReset={reset}
              resetKeys={[location.pathname]}
              fallbackRender={({ error, resetErrorBoundary }) => (
                <ErrorState
                  message={error instanceof Error ? error.message : 'Unexpected error'}
                  onRetry={resetErrorBoundary}
                />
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
            Weather App © {new Date().getFullYear()} · <Link to="/privacy">Privacy</Link>
          </span>
          <span>
            Weather data by{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo.com
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}
