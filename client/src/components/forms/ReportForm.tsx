import { useForm, Controller, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import type { z } from 'zod';
import { EVIDENCE_TYPES, REPORT_PURPOSES, URGENCY_LEVELS, reportInputSchema, type ReportInput } from '@shared/fields';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { VoiceField, fieldAria } from '@/components/VoiceField';
import { CheckboxGroup, ChoiceRadios, boolToChoice, errorText } from '@/components/form';
import type { Report } from '@/lib/types';

type FormIn = z.input<typeof reportInputSchema>;

export function reportDefaults(issueId: string, r?: Report | null): FormIn {
  return {
    issueId,
    purpose: (r?.purpose ?? []) as FormIn['purpose'],
    evidenceAvailable: (r?.evidenceAvailable ?? []) as FormIn['evidenceAvailable'],
    previousLegalAction: r?.previousLegalAction ?? '',
    urgency: (r?.urgency ?? '') as FormIn['urgency'],
    additionalStatement: r?.additionalStatement ?? '',
    legalSupportRequested: r ? boolToChoice(r.legalSupportRequested) : '',
  };
}

/** Report details (SDS §7.4 step 2): feature-specific fields only; everything else is reused. */
export function ReportForm({
  defaults,
  onSubmit,
  saving,
  onBack,
}: {
  defaults: FormIn;
  onSubmit: (v: ReportInput) => void;
  saving?: boolean;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const { register, control, handleSubmit, watch, formState } = useForm<FormIn, unknown, ReportInput>({
    resolver: zodResolver(reportInputSchema) as unknown as Resolver<FormIn, unknown, ReportInput>,
    defaultValues: defaults,
  });
  const e = formState.errors;
  const legal = watch('legalSupportRequested') as string | undefined;
  const yesNo = [
    { value: 'yes', label: t('common.yes') },
    { value: 'no', label: t('common.no') },
  ];

  return (
    <form noValidate className="space-y-7" onSubmit={handleSubmit(onSubmit)}>
      <VoiceField id="rw-purpose" group kind="choice" label={t('report.purpose')} help={t('report.purposeHelp')}>
        <Controller
          control={control}
          name="purpose"
          render={({ field }) => (
            <CheckboxGroup idPrefix="rw-purpose" value={field.value ?? []} onChange={field.onChange} options={REPORT_PURPOSES} labelFor={(v) => t(`report.purpose${v}`)} />
          )}
        />
      </VoiceField>

      <VoiceField id="rw-evidence" group kind="choice" label={t('report.evidence')} help={t('report.evidenceHelp')}>
        <Controller
          control={control}
          name="evidenceAvailable"
          render={({ field }) => (
            <CheckboxGroup idPrefix="rw-evidence" value={field.value ?? []} onChange={field.onChange} options={EVIDENCE_TYPES} labelFor={(v) => t(`options.evidence.${v}`)} />
          )}
        />
      </VoiceField>

      <VoiceField id="rw-prev" label={t('report.previousLegalAction')} help={t('report.previousLegalActionHelp')} error={errorText(t, e.previousLegalAction)}>
        <Textarea {...fieldAria('rw-prev', t('report.previousLegalActionHelp'), e.previousLegalAction?.message)} rows={3} className="min-h-24" {...register('previousLegalAction')} />
      </VoiceField>

      <VoiceField id="rw-urgency" group kind="choice" label={t('report.urgency')} help={t('report.urgencyHelp')}>
        <Controller
          control={control}
          name="urgency"
          render={({ field }) => (
            <ChoiceRadios
              idPrefix="rw-urgency"
              value={(field.value as string) ?? ''}
              onChange={field.onChange}
              options={URGENCY_LEVELS.map((u) => ({ value: u, label: t(`report.urgency${u}`) }))}
            />
          )}
        />
      </VoiceField>

      <VoiceField id="rw-statement" label={t('report.additionalStatement')} help={t('report.additionalStatementHelp')} error={errorText(t, e.additionalStatement)}>
        <Textarea {...fieldAria('rw-statement', t('report.additionalStatementHelp'), e.additionalStatement?.message)} rows={4} {...register('additionalStatement')} />
      </VoiceField>

      <VoiceField
        id="rw-legal"
        group
        kind="choice"
        label={t('report.requestLegal')}
        help={t('report.requestLegalHelp')}
        required
        error={e.legalSupportRequested ? t('errors.chooseOne') : undefined}
      >
        <Controller
          control={control}
          name="legalSupportRequested"
          render={({ field }) => (
            <ChoiceRadios idPrefix="rw-legal" value={field.value as string} onChange={field.onChange} options={yesNo} invalid={!!e.legalSupportRequested} />
          )}
        />
      </VoiceField>

      <div className="flex flex-wrap justify-between gap-3">
        <Button type="button" variant="ghost" onClick={onBack}>
          {t('common.back')}
        </Button>
        <Button type="submit" variant={legal === 'no' ? 'secondary' : 'default'} disabled={saving}>
          {saving ? t('common.saving') : legal === 'no' ? t('report.saveDraft') : t('common.continue')}
        </Button>
      </div>
    </form>
  );
}
