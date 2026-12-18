import type { ReactElement, ReactNode } from 'react';
import { classNames } from '@skyhood/ui';

interface TextPageProps {
  title: string;
  lead: string;
  className?: string;
  children: ReactNode;
}

/** The frame of the About, Contacts and Privacy pages: a title, an introduction and the rest. */
export function TextPage({ title, lead, className, children }: TextPageProps): ReactElement {
  return (
    <div
      className={classNames(
        'grid grid-cols-1 gap-8 pt-6 pb-12 md:gap-12 md:pt-12 md:pb-16',
        className
      )}>
      <div className="grid grid-cols-1 content-start gap-3">
        <h1 className="text-2xl wrap-break-word hyphens-auto">{title}</h1>
        <p className="max-w-170 text-pretty text-text-secondary">{lead}</p>
      </div>
      {children}
    </div>
  );
}
