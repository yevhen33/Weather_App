import type { ReactElement } from 'react';
import { useNavigate } from 'react-router';
import errorImage from '../../assets/images/error.png';
import { Button } from '../../components/Button/Button';
import './NotFoundPage.scss';
import { usePageMeta } from '../../hooks/usePageMeta';

export default function NotFoundPage(): ReactElement {
  usePageMeta('Page not found', 'This page does not exist. Search for a city or go back home.');
  const navigate = useNavigate();
  return (
    <div className="page not-found">
      <h1 className="page__title">Error 404</h1>
      <img className="not-found__image" src={errorImage} alt="" width={256} height={256} />
      <h2>Page not found</h2>
      <p className="page__lead">
        Sorry, we couldn't find the page at this address. Go back or return home.
      </p>
      <div className="not-found__actions">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Go back
        </Button>
        <Button onClick={() => navigate('/')}>Go home</Button>
      </div>
    </div>
  );
}
