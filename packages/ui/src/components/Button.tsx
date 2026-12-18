import type { ComponentProps, ReactElement } from 'react';
import { classNames, FOCUS_RING } from './classNames.ts';

type ButtonVariant = 'primary' | 'secondary' | 'text';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'border-transparent bg-primary px-6 text-on-primary enabled:hover:bg-primary/88 enabled:active:bg-primary/78',
  secondary:
    'border-border-strong bg-card px-6 text-text enabled:hover:bg-sunken enabled:active:border-text',
  text: 'border-transparent bg-transparent px-3 text-accent enabled:hover:bg-accent-soft enabled:active:border-accent'
};

/** A 44px pill button, large enough for touch. */
export function Button({
  variant = 'primary',
  type = 'button',
  className,
  ...rest
}: ButtonProps): ReactElement {
  return (
    <button
      type={type}
      className={classNames(
        'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border py-2 font-sans text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        FOCUS_RING,
        VARIANTS[variant],
        className
      )}
      {...rest}
    />
  );
}
