import type { Messages } from './messages/en';

/** Schemas carry these keys as messages, so errors already on screen follow a language switch. */
export type ValidationKey = keyof Messages['forms']['validation'];

export function translateValidation(message: string | undefined, t: Messages): string | undefined {
  if (message === undefined) return undefined;
  const messages = t.forms.validation;
  return Object.hasOwn(messages, message) ? messages[message as ValidationKey] : message;
}
