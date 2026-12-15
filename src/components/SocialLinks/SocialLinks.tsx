import type { ReactElement } from 'react';
import Facebook from '../../assets/social/fb.svg?react';
import Instagram from '../../assets/social/inst.svg?react';
import Telegram from '../../assets/social/tg.svg?react';
import './SocialLinks.scss';

const LINKS = [
  { href: 'https://www.facebook.com', label: 'Facebook', Icon: Facebook },
  { href: 'https://www.instagram.com', label: 'Instagram', Icon: Instagram },
  { href: 'https://t.me', label: 'Telegram', Icon: Telegram }
] as const;

export function SocialLinks(): ReactElement {
  return (
    <section className="social" aria-labelledby="social-title">
      <h2 id="social-title" className="social__title">
        We are in social networks
      </h2>
      <ul className="social__list">
        {LINKS.map(({ href, label, Icon }) => (
          <li key={href}>
            <a className="social__link" href={href} target="_blank" rel="noreferrer">
              <Icon aria-hidden="true" focusable="false" />
              <span className="visually-hidden">{label} (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
