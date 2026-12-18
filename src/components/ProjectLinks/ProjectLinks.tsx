import type { ReactElement } from 'react';
import { NEW_ISSUE_URL, REPOSITORY_URL } from '../../config/project';
import { Icon, type IconName } from '../Icon/Icon';
import { useT } from '../../i18n';
import { usePageT } from '../../i18n/pages';
import './ProjectLinks.scss';

interface ProjectLink {
  href: string;
  label: 'sourceCode' | 'reportIssue';
  icon: IconName;
}

const LINKS: ProjectLink[] = [
  { href: REPOSITORY_URL, label: 'sourceCode', icon: 'github' },
  { href: NEW_ISSUE_URL, label: 'reportIssue', icon: 'bug' }
];

/** Where the project lives: the open-source repository and its issue tracker. */
export function ProjectLinks(): ReactElement {
  const t = useT();
  const pageText = usePageT();
  return (
    <section className="project-links" aria-labelledby="project-links-title">
      <h2 id="project-links-title" className="project-links__title">
        {pageText.contacts.projectLinksTitle}
      </h2>
      <ul className="project-links__list">
        {LINKS.map(({ href, label, icon }) => (
          <li key={href}>
            <a className="project-links__link" href={href} target="_blank" rel="noreferrer">
              <Icon name={icon} size={20} />
              {pageText.contacts[label]}
              <span className="visually-hidden">{t.common.opensInNewTab}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
