import type { ReactElement } from 'react';
import { useNavigate } from 'react-router';
import errorImage from '../../assets/images/error.png';
import { Button } from '../../components/Button/Button';
import './NotFoundPage.scss';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useT } from '../../i18n';
import { usePageT } from '../../i18n/pages';

export default function NotFoundPage(): ReactElement {
  const t = useT();
  const pageText = usePageT();
  const text = pageText.notFound;
  usePageMeta(text.meta.title, text.meta.description);
  const navigate = useNavigate();
  return (
    <div className="page not-found">
      <h1 className="page__title">{text.title}</h1>
      <img className="not-found__image" src={errorImage} alt="" width={256} height={256} />
      <h2>{text.subtitle}</h2>
      <p className="page__lead">{text.lead}</p>
      <div className="not-found__actions">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          {t.common.goBack}
        </Button>
        <Button onClick={() => navigate('/')}>{t.common.goHome}</Button>
      </div>
    </div>
  );
}
