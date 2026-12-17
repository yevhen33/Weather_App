import * as z from 'zod/mini';
import type { ValidationKey } from '../../i18n/validation';

export const RATINGS = ['very-good', 'good', 'bad', 'very-bad'] as const;

// Messages are translation keys; the form shows them through translateValidation().
const error = (key: ValidationKey) => key;

export const feedbackSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(2, error('nameTooShort'))),
  email: z.pipe(
    z.string().check(z.trim(), z.minLength(1, error('emailRequired'))),
    z.email(error('emailInvalid'))
  ),
  rating: z.enum(RATINGS, { error: error('ratingRequired') }),
  message: z.string().check(
    z.trim(),
    z.refine(value => value.length === 0 || value.length >= 10, {
      message: error('messageTooShort')
    })
  ),
  terms: z.boolean().check(z.refine(Boolean, { message: error('termsRequired') }))
});

export type FeedbackFormInput = z.input<typeof feedbackSchema>;
export type FeedbackFormValues = z.output<typeof feedbackSchema>;
