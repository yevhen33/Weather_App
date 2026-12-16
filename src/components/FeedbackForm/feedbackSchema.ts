import * as z from 'zod/mini';

export const RATINGS = [
  { value: 'very-good', label: 'Very good' },
  { value: 'good', label: 'Good' },
  { value: 'bad', label: 'Bad' },
  { value: 'very-bad', label: 'Very bad' }
] as const;

export const feedbackSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(2, 'Please enter at least 2 characters')),
  email: z.pipe(
    z.string().check(z.trim(), z.minLength(1, 'Email is required')),
    z.email('Enter a valid email address')
  ),
  rating: z.enum(['very-good', 'good', 'bad', 'very-bad'], {
    error: 'Please choose a rating'
  }),
  message: z.string().check(
    z.trim(),
    z.refine(value => value.length === 0 || value.length >= 10, {
      message: 'Message should be at least 10 characters'
    })
  ),
  terms: z.boolean().check(z.refine(Boolean, { message: 'You need to accept the privacy policy' }))
});

export type FeedbackFormInput = z.input<typeof feedbackSchema>;
export type FeedbackFormValues = z.output<typeof feedbackSchema>;
