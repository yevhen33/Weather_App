import type { ReactElement } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ideaSchema, type IdeaFormValues } from '../../lib/contactSchema';
import { FormField } from '../FormField/FormField';
import { Button } from '../Button/Button';
import { EmailNote } from '../FormField/EmailNote';
import { FormStatus } from '../FormField/FormStatus';
import { HoneypotField } from '../FormField/HoneypotField';
import { useContactForm } from '../../hooks/useContactForm';
import { usePageT } from '../../i18n/pages';
import { translateValidation } from '../../i18n/validation';

export function IdeaForm(): ReactElement {
  const { status, send, honeypotRef } = useContactForm();
  const t = usePageT();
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

  const onSubmit = async (values: IdeaFormValues) => {
    if (await send({ kind: 'idea', ...values })) reset();
  };

  return (
    <form className="form card" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2 className="form__title text-gradient">{text.title}</h2>
      <EmailNote />
      <HoneypotField inputRef={honeypotRef} />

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
          {t.forms.send}
        </Button>
      </div>

      <FormStatus status={status} sentText={text.sent} />
    </form>
  );
}
