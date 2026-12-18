import type { ReactElement } from 'react';
import { FeedbackForm } from '../../components/FeedbackForm/FeedbackForm';
import { ProjectLinks } from '../../components/ProjectLinks/ProjectLinks';
import { TextPage } from '../../components/TextPage/TextPage';
import { usePageMeta } from '../../hooks/usePageMeta';
import { usePageT } from '../../i18n/pages';

export default function ContactsPage(): ReactElement {
  const t = usePageT();
  usePageMeta(t.contacts.meta.title, t.contacts.meta.description);
  return (
    <TextPage
      title={t.contacts.title}
      lead={t.contacts.lead}
      className="lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-y-8">
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <FeedbackForm />
      </div>
      <ProjectLinks />
    </TextPage>
  );
}
