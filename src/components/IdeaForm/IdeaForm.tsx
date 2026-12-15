import { useState, type ReactElement } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { saveSubmission } from '../../lib/submissions';
import { FormField } from '../FormField/FormField';
import { Button } from '../Button/Button';

const ideaSchema = z.object({
  name: z.string().trim().min(2, 'Please enter at least 2 characters'),
  idea: z.string().trim().min(5, 'Please enter at least 5 characters')
});

type IdeaFormValues = z.infer<typeof ideaSchema>;

export function IdeaForm(): ReactElement {
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting }
  } = useForm<IdeaFormValues>({
    resolver: zodResolver(ideaSchema),
    defaultValues: { name: '', idea: '' },
    mode: 'onChange'
  });

  const onSubmit = (values: IdeaFormValues) => {
    try {
      saveSubmission('ideas', values);
      setIsSaved(true);
      setSaveError(false);
      reset();
    } catch (error) {
      console.error('Failed to save idea', error);
      setSaveError(true);
    }
  };

  return (
    <form className="form card" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2 className="form__title text-gradient">Send us your ideas</h2>

      <FormField id="idea-name" label="Full name" required error={errors.name?.message}>
        <input type="text" autoComplete="name" {...register('name')} />
      </FormField>

      <FormField id="idea-text" label="Your idea" required error={errors.idea?.message}>
        <textarea {...register('idea')} />
      </FormField>

      <div className="form__actions">
        <Button type="submit" disabled={!isValid || isSubmitting}>
          Send
        </Button>
      </div>

      <p className={`form__status form__status--${saveError ? 'error' : 'success'}`} role="status">
        {isSaved && !saveError && 'Thanks! We received your idea.'}
        {saveError && 'Could not save your idea. Please try again.'}
      </p>
    </form>
  );
}
