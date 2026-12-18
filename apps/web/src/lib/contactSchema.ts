// Shared by the forms and the api/contact.ts function, so both apply the same rules.
// Keep it free of app imports: Vercel runs functions as unbundled ESM.
import * as z from 'zod/mini';

export const RATINGS = ['very-good', 'good', 'bad', 'very-bad'] as const;

export const MAX_NAME_LENGTH = 100;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_TEXT_LENGTH = 2000;

/** Schemas carry translation keys as messages; forms show them through translateValidation(). */
export type ContactValidationKey =
  | 'nameTooShort'
  | 'emailRequired'
  | 'emailInvalid'
  | 'ratingRequired'
  | 'messageTooShort'
  | 'termsRequired'
  | 'ideaTooShort'
  | 'tooLong';

const error = (key: ContactValidationKey) => key;

const nameSchema = z
  .string()
  .check(
    z.trim(),
    z.minLength(2, error('nameTooShort')),
    z.maxLength(MAX_NAME_LENGTH, error('tooLong'))
  );

export const feedbackSchema = z.object({
  name: nameSchema,
  email: z.pipe(
    z
      .string()
      .check(
        z.trim(),
        z.minLength(1, error('emailRequired')),
        z.maxLength(MAX_EMAIL_LENGTH, error('tooLong'))
      ),
    z.email(error('emailInvalid'))
  ),
  rating: z.enum(RATINGS, { error: error('ratingRequired') }),
  message: z.string().check(
    z.trim(),
    z.refine(value => value.length === 0 || value.length >= 10, {
      message: error('messageTooShort')
    }),
    z.maxLength(MAX_TEXT_LENGTH, error('tooLong'))
  ),
  terms: z.boolean().check(z.refine(Boolean, { message: error('termsRequired') }))
});

export const ideaSchema = z.object({
  name: nameSchema,
  idea: z
    .string()
    .check(
      z.trim(),
      z.minLength(5, error('ideaTooShort')),
      z.maxLength(MAX_TEXT_LENGTH, error('tooLong'))
    )
});

/** Honeypot: people never see this field, so anything in it means a bot. */
const honeypot = { website: z.string().check(z.maxLength(0)) };

export const contactRequestSchema = z.discriminatedUnion('kind', [
  z.extend(feedbackSchema, { kind: z.literal('feedback'), ...honeypot }),
  z.extend(ideaSchema, { kind: z.literal('idea'), ...honeypot })
]);

export type FeedbackFormInput = z.input<typeof feedbackSchema>;
export type FeedbackFormValues = z.output<typeof feedbackSchema>;
export type IdeaFormValues = z.output<typeof ideaSchema>;
export type ContactRequest = z.output<typeof contactRequestSchema>;
