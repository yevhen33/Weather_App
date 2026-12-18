import type { ComponentProps, ReactElement } from 'react';
import { buttonClassName, type ButtonVariant } from './classNames.ts';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
}

/** A 44px pill button, large enough for touch. */
export function Button({
  variant = 'primary',
  type = 'button',
  className,
  ...rest
}: ButtonProps): ReactElement {
  return <button type={type} className={buttonClassName(variant, className)} {...rest} />;
}
