/** Joins class names and drops the empty ones. */
export function classNames(...names: (string | false | undefined)[]): string {
  return names.filter(Boolean).join(' ');
}

// shadow-none removes the old app-wide focus ring, which stays until the last SCSS page is gone.
export const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent focus-visible:shadow-none';

/** Shared with links that look like an icon button. */
export const ICON_BUTTON = classNames(
  'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 transition-colors hover:bg-current/8 active:bg-current/14 aria-disabled:cursor-not-allowed aria-disabled:bg-transparent aria-disabled:opacity-30',
  FOCUS_RING
);
