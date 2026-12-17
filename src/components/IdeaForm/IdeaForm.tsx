import { useState, type ReactElement } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod/mini';
import { saveSubmission } from '../../lib/submissions';
import { FormField } from '../FormField/FormField';
import { Button } from '../Button/Button';
import { reportError } from '../../lib/monitoring';
import { LocalSaveNote } from '../FormField/LocalSaveNote';
import { useT } from '../../i18n';
import { translateValidation, type ValidationKey } from '../../i18n/validation';

// Messages are translation keys; the form shows them through translateValidation().
const error = (key: ValidationKey) => key;

const ideaSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(2, error('nameTooShort'))),
  idea: z.string().check(z.trim(), z.minLength(5, error('ideaTooShort')))
});

type IdeaFormValues = z.infer<typeof ideaSchema>;

export function IdeaForm(): ReactElement {
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const t = useT();
  const text = t.forms.idea;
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
      <h2 className="form__title text-gradient">{text.title}</h2>
      <LocalSaveNote />

      <FormField
        id="idea-name"
        label={t.forms.fullName}
        required
        error={translateValidation(errors.name?.message, t)}>
        <input type="text" autoComplete="name" {...register('name')} />
      </FormField>

      <FormField
        id="idea-text"
        label={text.idea}
        required
        error={translateValidation(errors.idea?.message, t)}>
        <textarea {...register('idea')} />
      </FormField>

      <div className="form__actions">
        <Button type="submit" disabled={isSubmitting}>
          {t.common.save}
        </Button>
      </div>

      <p className={`form__status form__status--${saveError ? 'error' : 'success'}`} role="status">
        {isSaved && !saveError && text.saved}
        {saveError && text.saveFailed}
      </p>
    </form>
  );
}
