import type { ReactElement } from 'react';
import { NEW_ISSUE_URL, REPOSITORY_URL } from '../../config/project';
import { Icon, type IconName } from '../Icon/Icon';
import './ProjectLinks.scss';

interface ProjectLink {
  href: string;
  label: string;
  icon: IconName;
}

const LINKS: ProjectLink[] = [
  { href: REPOSITORY_URL, label: 'Source code', icon: 'github' },
  { href: NEW_ISSUE_URL, label: 'Report an issue', icon: 'bug' }
];

/** Where the project lives: the open-source repository and its issue tracker. */
export function ProjectLinks(): ReactElement {
  return (
    <section className="project-links" aria-labelledby="project-links-title">
      <h2 id="project-links-title" className="project-links__title">
        Open source on GitHub
      </h2>
      <ul className="project-links__list">
        {LINKS.map(({ href, label, icon }) => (
          <li key={href}>
            <a className="project-links__link" href={href} target="_blank" rel="noreferrer">
              <Icon name={icon} size={20} />
              {label}
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
