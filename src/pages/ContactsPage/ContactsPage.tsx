import type { ReactElement } from 'react';
// Decorative background as a plain image: inlining it as a component added 24 kB to the JS chunk.
import circleUrl from '../../assets/images/circle.svg';
import { FeedbackForm } from '../../components/FeedbackForm/FeedbackForm';
import { ProjectLinks } from '../../components/ProjectLinks/ProjectLinks';
import './ContactsPage.scss';
import { usePageMeta } from '../../hooks/usePageMeta';
import { STATIC_PAGES } from '../../config/pageHead';

export default function ContactsPage(): ReactElement {
  usePageMeta(STATIC_PAGES['/contacts'].title, STATIC_PAGES['/contacts'].description);
  return (
    <div className="page contacts">
      <img src={circleUrl} className="contacts__bg" alt="" width={822} height={604} />
      <h1 className="page__title">We are ready for criticism!</h1>
      <p className="page__lead">
        Found a bug, missing a feature or just want to say hi? Leave your feedback below. There is
        no server behind this demo, so your message is stored locally in your browser.
      </p>
      <FeedbackForm />
      <ProjectLinks />
    </div>
  );
}
