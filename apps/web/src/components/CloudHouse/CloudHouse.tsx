import type { ReactElement } from 'react';

/** The house in a cloud from the app icon. Decoration. */
export function CloudHouse({ className }: { className?: string }): ReactElement {
  return (
    <svg viewBox="0 0 152 118" aria-hidden="true" focusable="false" className={className}>
      <g fill="#fff">
        <rect x="2" y="56" width="148" height="60" rx="30" />
        <circle cx="48" cy="58" r="34" />
        <circle cx="94" cy="46" r="44" />
      </g>
      <path className="fill-sun" d="M60 116V88a16 16 0 0 1 32 0v28Z" />
    </svg>
  );
}
