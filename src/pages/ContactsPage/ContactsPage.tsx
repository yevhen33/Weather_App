import type { ReactElement } from 'react';
import Circle from '../../assets/images/circle.svg?react';
import { FeedbackForm } from '../../components/FeedbackForm/FeedbackForm';
import { SocialLinks } from '../../components/SocialLinks/SocialLinks';
import './ContactsPage.scss';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function ContactsPage(): ReactElement {
  usePageTitle('Contacts');
  return (
    <div className="page contacts">
      <Circle className="contacts__bg" aria-hidden="true" />
      <h1 className="page__title">We are ready for criticism!</h1>
      <p className="page__lead">
        Found a bug, missing a feature or just want to say hi? Leave your feedback below. There is
        no server behind this demo, so your message is stored locally in your browser.
      </p>
      <FeedbackForm />
      <SocialLinks />
    </div>
  );
}
