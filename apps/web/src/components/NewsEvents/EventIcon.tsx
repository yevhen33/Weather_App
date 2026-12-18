import type { ReactElement } from 'react';
import type { NewsEvent } from '../../lib/newsSchema';

// Drawn like the ones in Icon, but only this page needs them, so they stay out of the first load.
const PATHS: Record<NewsEvent['type'], ReactElement> = {
  earthquake: <path d="M2.5 12.5h4L9 5l4.5 14 3-8.5 1.5 2h3.5" />,
  storm: (
    <>
      <circle cx="12" cy="12" r="2.5" />
      <path d="M18.5 12a6.5 6.5 0 1 1-6.5-6.5H20.5M5.5 12a6.5 6.5 0 1 1 6.5 6.5H3.5" />
    </>
  ),
  volcano: (
    <>
      <path d="M3 20.5 9 11h6l6 9.5ZM9 11l1.5 2.5L12 12l1.5 1.5L15 11" />
      <path d="M12 8V3.5M8.5 7.5 7 5M15.5 7.5 17 5" />
    </>
  )
};

export function EventIcon({ type }: { type: NewsEvent['type'] }): ReactElement {
  return (
    <svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false">
      {PATHS[type]}
    </svg>
  );
}
