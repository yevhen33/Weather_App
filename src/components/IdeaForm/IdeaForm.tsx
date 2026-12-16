import { useState, type ReactElement } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod/mini';
import { saveSubmission } from '../../lib/submissions';
import { FormField } from '../FormField/FormField';
import { Button } from '../Button/Button';
import { reportError } from '../../lib/monitoring';
import { LocalSaveNote } from '../FormField/LocalSaveNote';

const ideaSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(2, 'Please enter at least 2 characters')),
  idea: z.string().check(z.trim(), z.minLength(5, 'Please enter at least 5 characters'))
});

type IdeaFormValues = z.infer<typeof ideaSchema>;

export function IdeaForm(): ReactElement {
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<IdeaFormValues>({
    resolver: zodResolver(ideaSchema),
    defaultValues: { name: '', idea: '' },
    mode: 'onTouched'
  });

  const onSubmit = (values: IdeaFormValues) => {
    try {
      saveSubmission('ideas', values);
      setIsSaved(true);
      setSaveError(false);
      reset();
    } catch (error) {
      reportError('Failed to save idea', error);
      setSaveError(true);
    }
  };

  return (
    <form className="form card" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2 className="form__title text-gradient">Share your ideas</h2>
      <LocalSaveNote />

      <FormField id="idea-name" label="Full name" required error={errors.name?.message}>
        <input type="text" autoComplete="name" {...register('name')} />
      </FormField>

      <FormField id="idea-text" label="Your idea" required error={errors.idea?.message}>
        <textarea {...register('idea')} />
      </FormField>

      <div className="form__actions">
        <Button type="submit" disabled={isSubmitting}>
          Save
        </Button>
      </div>

      <p className={`form__status form__status--${saveError ? 'error' : 'success'}`} role="status">
        {isSaved && !saveError && 'Thanks! Your idea is saved in this browser.'}
        {saveError && 'Could not save your idea. Please try again.'}
      </p>
    </form>
  );
}
