import { lazy, type ReactElement } from 'react';
import { Route, Routes } from 'react-router';
import { Layout } from '../components/Layout/Layout';
import HomePage from '../pages/HomePage/HomePage';

const SearchPage = lazy(() => import('../pages/SearchPage/SearchPage'));
const CityPage = lazy(() => import('../pages/CityPage/CityPage'));
const AboutPage = lazy(() => import('../pages/AboutPage/AboutPage'));
const ContactsPage = lazy(() => import('../pages/ContactsPage/ContactsPage'));
const PrivacyPage = lazy(() => import('../pages/PrivacyPage/PrivacyPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage/NotFoundPage'));

export function AppRoutes(): ReactElement {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="search/:id" element={<CityPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contacts" element={<ContactsPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
