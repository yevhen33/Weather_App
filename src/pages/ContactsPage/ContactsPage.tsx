import type { ReactElement } from 'react';
// Decorative background as a plain image: inlining it as a component added 24 kB to the JS chunk.
import circleUrl from '../../assets/images/circle.svg';
import { FeedbackForm } from '../../components/FeedbackForm/FeedbackForm';
import { ProjectLinks } from '../../components/ProjectLinks/ProjectLinks';
import './ContactsPage.scss';
import { usePageMeta } from '../../hooks/usePageMeta';
import { usePageT } from '../../i18n/pages';

export default function ContactsPage(): ReactElement {
  const t = usePageT();
  usePageMeta(t.contacts.meta.title, t.contacts.meta.description);
  return (
    <div className="page contacts">
      <img src={circleUrl} className="contacts__bg" alt="" width={822} height={604} />
      <h1 className="page__title">{t.contacts.title}</h1>
      <p className="page__lead">{t.contacts.lead}</p>
      <FeedbackForm />
      <ProjectLinks />
    </div>
  );
}
