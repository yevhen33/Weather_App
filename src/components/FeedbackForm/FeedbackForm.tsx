import { useState, type ReactElement } from 'react';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { saveSubmission } from '../../lib/submissions';
import { FormField } from '../FormField/FormField';
import { Button } from '../Button/Button';
import { reportError } from '../../lib/monitoring';
import { LocalSaveNote } from '../FormField/LocalSaveNote';
import { useT } from '../../i18n';
import { translateValidation } from '../../i18n/validation';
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
  const t = useT();
  const text = t.forms.feedback;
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
      <h2 className="form__title text-gradient">{text.title}</h2>
      <LocalSaveNote />

      <FormField
        id="feedback-name"
        label={t.forms.fullName}
        required
        error={translateValidation(errors.name?.message, t)}>
        <input type="text" autoComplete="name" {...register('name')} />
      </FormField>

      <FormField
        id="feedback-email"
        label={text.email}
        required
        error={translateValidation(errors.email?.message, t)}>
        <input type="email" autoComplete="email" {...register('email')} />
      </FormField>

      <FormField
        id="feedback-rating"
        label={text.rating}
        required
        error={translateValidation(errors.rating?.message, t)}>
        <select {...register('rating')}>
          <option value="">{text.ratingPlaceholder}</option>
          {RATINGS.map(rating => (
            <option key={rating} value={rating}>
              {text.ratings[rating]}
            </option>
          ))}
        </select>
      </FormField>

      <FormField
        id="feedback-message"
        label={text.message}
        hint={text.messageHint}
        error={translateValidation(errors.message?.message, t)}>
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
            {text.termsBefore}
            <Link to="/privacy">{text.termsLink}</Link>
          </span>
        </label>
        {errors.terms && (
          <p id="feedback-terms-error" className="form-field__error">
            {translateValidation(errors.terms.message, t)}
          </p>
        )}
      </div>

      <div className="form__actions">
        <Button type="submit" disabled={isSubmitting}>
          {t.common.save}
        </Button>
      </div>

      <p
        className={`form__status form__status--${status === 'error' ? 'error' : 'success'}`}
        role="status">
        {status === 'success' && text.saved}
        {status === 'error' && text.saveFailed}
      </p>
    </form>
  );
}
