import { useState, type ReactElement } from 'react';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { saveSubmission } from '../../lib/submissions';
import { FormField } from '../FormField/FormField';
import { Button } from '../Button/Button';
import { reportError } from '../../lib/monitoring';
import { LocalSaveNote } from '../FormField/LocalSaveNote';
import {
  feedbackSchema,
  RATINGS,
  type FeedbackFormInput,
  type FeedbackFormValues
} from './feedbackSchema';

type SubmitStatus = 'idle' | 'success' | 'error';

const DEFAULT_VALUES: FeedbackFormInput = {
  name: '',
  email: '',
  rating: '' as FeedbackFormInput['rating'],
  message: '',
  terms: false
};

export function FeedbackForm(): ReactElement {
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FeedbackFormInput, unknown, FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched'
  });

  const onSubmit = (values: FeedbackFormValues) => {
    try {
      saveSubmission('feedback', values);
      setStatus('success');
      reset();
    } catch (error) {
      reportError('Failed to save feedback', error);
      setStatus('error');
    }
  };

  return (
    <form className="form card" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2 className="form__title text-gradient">Leave feedback</h2>
      <LocalSaveNote />

      <FormField id="feedback-name" label="Full name" required error={errors.name?.message}>
        <input type="text" autoComplete="name" {...register('name')} />
      </FormField>

      <FormField id="feedback-email" label="Email" required error={errors.email?.message}>
        <input type="email" autoComplete="email" {...register('email')} />
      </FormField>

      <FormField
        id="feedback-rating"
        label="How would you rate the app?"
        required
        error={errors.rating?.message}>
        <select {...register('rating')}>
          <option value="">Choose one of the options</option>
          {RATINGS.map(rating => (
            <option key={rating.value} value={rating.value}>
              {rating.label}
            </option>
          ))}
        </select>
      </FormField>

      <FormField
        id="feedback-message"
        label="Your message"
        hint="Optional, at least 10 characters."
        error={errors.message?.message}>
        <textarea {...register('message')} />
      </FormField>

      <div className="form-field">
        <label className="form-checkbox">
          <input
            type="checkbox"
            aria-invalid={errors.terms ? true : undefined}
            aria-describedby={errors.terms ? 'feedback-terms-error' : undefined}
            {...register('terms')}
          />
          <span>
            I agree with the <Link to="/privacy">privacy policy</Link>
          </span>
        </label>
        {errors.terms && (
          <p id="feedback-terms-error" className="form-field__error">
            {errors.terms.message}
          </p>
        )}
      </div>

      <div className="form__actions">
        <Button type="submit" disabled={isSubmitting}>
          Save
        </Button>
      </div>

      <p
        className={`form__status form__status--${status === 'error' ? 'error' : 'success'}`}
        role="status">
        {status === 'success' && 'Thank you! Your feedback is saved in this browser.'}
        {status === 'error' && 'Could not save your feedback. Please try again.'}
      </p>
    </form>
  );
}
