import { useForm, Controller, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import type { z } from 'zod';
import {
  DESIRED_OUTCOMES, ISSUE_TYPES, PERPETRATOR_RELATIONSHIPS, PREVIOUS_REPORTS, REGIONS,
  issueInputSchema, type IssueInput,
} from '@shared/fields';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { VoiceField, fieldAria } from '@/components/VoiceField';
import { WithholdToggle } from '@/components/WithholdToggle';
import { UrgentSafetyPanel } from '@/components/UrgentSafetyPanel';
import { CheckboxGroup, ChoiceRadios, OptionSelect, boolToChoice, errorText } from '@/components/form';
import type { CaseIssue } from '@/lib/types';

type FormIn = z.input<typeof issueInputSchema>;
type IssueKey = 'narrative' | 'occurredOn' | 'incidentLocation' | 'perpetrator' | 'healthConcern' | 'previousReport' | 'witnesses';

export function issueDefaults(i?: CaseIssue): FormIn {
  return {
    issueType: (i?.issueType ?? '') as FormIn['issueType'],
    narrative: i?.narrative ?? '',
    occurredOn: i?.occurredOn ?? '',
    occurredPeriodNote: i?.occurredPeriodNote ?? '',
    isOngoing: i ? boolToChoice(i.isOngoing) : '',
    incidentRegion: i?.incidentRegion ?? '',
    incidentCity: i?.incidentCity ?? '',
    incidentPlaceNote: i?.incidentPlaceNote ?? '',
    perpetratorRelationship: i?.perpetratorRelationship ?? '',
    perpetratorDetails: i?.perpetratorDetails ?? '',
    healthConcern: boolToChoice(i?.healthConcern),
    healthConcernNote: i?.healthConcernNote ?? '',
    previousReport: i?.previousReport ?? '',
    previousReportNote: i?.previousReportNote ?? '',
    witnessesNote: i?.witnessesNote ?? '',
    desiredOutcomes: i?.desiredOutcomes ?? [],
    anonymity: (i?.anonymity ?? {}) as FormIn['anonymity'],
  };
}

/** Case Issue form (SDS §6 "Case Issue step"). */
export function IssueForm({
  defaults,
  onSubmit,
  submitLabel,
  saving,
  onCancel,
}: {
  defaults: FormIn;
  onSubmit: (v: IssueInput) => void;
  submitLabel: string;
  saving?: boolean;
  onCancel?: () => void;
}) {
  const { t } = useTranslation();
  const form = useForm<FormIn, unknown, IssueInput>({ resolver: zodResolver(issueInputSchema) as unknown as Resolver<FormIn, unknown, IssueInput>, defaultValues: defaults });
  const { register, control, handleSubmit, watch, formState } = form;
  const e = formState.errors;
  const L = (k: string) => t(`fields.issue.${k}.label`);
  const H = (k: string) => t(`fields.issue.${k}.help`);
  const ongoing = watch('isOngoing');
  const health = watch('healthConcern');
  const prev = watch('previousReport') as string | null | undefined;
  const yesNo = [
    { value: 'yes', label: t('common.yes') },
    { value: 'no', label: t('common.no') },
  ];

  const withhold = (key: IssueKey, label: string) => (
    <Controller
      control={control}
      name={`anonymity.${key}` as const}
      render={({ field }) => <WithholdToggle id={`iw-${key}`} fieldLabel={label} value={field.value} onChange={field.onChange} />}
    />
  );

  return (
    <form noValidate className="space-y-7" onSubmit={handleSubmit(onSubmit)}>
      <VoiceField id="i-type" kind="choice" label={L('issueType')} help={H('issueType')} required error={errorText(t, e.issueType)}>
        <Controller
          control={control}
          name="issueType"
          render={({ field }) => (
            <OptionSelect
              id="i-type"
              value={field.value}
              onChange={field.onChange}
              options={ISSUE_TYPES}
              labelFor={(v) => t(`options.issueType.${v}`)}
              placeholder={t('common.selectPlaceholder')}
              invalid={!!e.issueType}
              describedBy="i-type-help"
            />
          )}
        />
      </VoiceField>

      <VoiceField id="i-narrative" label={L('narrative')} help={H('narrative')} required aside={withhold('narrative', L('narrative'))} error={errorText(t, e.narrative)}>
        <Textarea {...fieldAria('i-narrative', H('narrative'), e.narrative?.message)} rows={6} {...register('narrative')} />
      </VoiceField>

      <VoiceField id="i-ongoing" group kind="choice" label={L('isOngoing')} help={H('isOngoing')} required error={e.isOngoing ? t('errors.chooseOne') : undefined}>
        <Controller
          control={control}
          name="isOngoing"
          render={({ field }) => <ChoiceRadios idPrefix="i-ongoing" value={field.value as string} onChange={field.onChange} options={yesNo} invalid={!!e.isOngoing} />}
        />
      </VoiceField>
      {ongoing === 'yes' && <UrgentSafetyPanel />}

      <div className="space-y-5 rounded-3xl border-[1.5px] border-border/80 bg-background/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-medium">{L('occurredOn')}</h3>
          {withhold('occurredOn', L('occurredOn'))}
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <VoiceField id="i-date" kind="choice" label={L('occurredOn')} help={H('occurredOn')}>
            <Input type="date" {...fieldAria('i-date', H('occurredOn'))} max={new Date().toISOString().slice(0, 10)} {...register('occurredOn')} />
          </VoiceField>
          <VoiceField id="i-period" label={L('occurredPeriodNote')} help={H('occurredPeriodNote')}>
            <Input {...fieldAria('i-period', H('occurredPeriodNote'))} autoComplete="off" {...register('occurredPeriodNote')} />
          </VoiceField>
        </div>
      </div>

      <div className="space-y-5 rounded-3xl border-[1.5px] border-border/80 bg-background/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-medium">{L('incidentPlaceNote')}</h3>
          {withhold('incidentLocation', L('incidentRegion'))}
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <VoiceField id="i-region" kind="choice" label={L('incidentRegion')} help={H('incidentRegion')}>
            <Controller
              control={control}
              name="incidentRegion"
              render={({ field }) => (
                <OptionSelect id="i-region" value={field.value as string} onChange={field.onChange} options={REGIONS} labelFor={(v) => t(`options.region.${v}`)} placeholder={t('common.selectPlaceholder')} />
              )}
            />
          </VoiceField>
          <VoiceField id="i-city" label={L('incidentCity')} help={H('incidentCity')}>
            <Input {...fieldAria('i-city', H('incidentCity'))} autoComplete="off" {...register('incidentCity')} />
          </VoiceField>
        </div>
        <VoiceField id="i-place" label={L('incidentPlaceNote')} help={H('incidentPlaceNote')}>
          <Input {...fieldAria('i-place', H('incidentPlaceNote'))} autoComplete="off" {...register('incidentPlaceNote')} />
        </VoiceField>
      </div>

      <div className="space-y-5 rounded-3xl border-[1.5px] border-border/80 bg-background/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-medium">{L('perpetratorRelationship')}</h3>
          {withhold('perpetrator', L('perpetratorRelationship'))}
        </div>
        <VoiceField id="i-rel" kind="choice" label={L('perpetratorRelationship')} help={H('perpetratorRelationship')}>
          <Controller
            control={control}
            name="perpetratorRelationship"
            render={({ field }) => (
              <OptionSelect
                id="i-rel"
                value={field.value as string}
                onChange={field.onChange}
                options={PERPETRATOR_RELATIONSHIPS}
                labelFor={(v) => t(`options.perpetratorRelationship.${v}`)}
                placeholder={t('common.selectPlaceholder')}
              />
            )}
          />
        </VoiceField>
        <VoiceField id="i-perp" label={L('perpetratorDetails')} help={H('perpetratorDetails')}>
          <Textarea {...fieldAria('i-perp', H('perpetratorDetails'))} rows={3} className="min-h-24" {...register('perpetratorDetails')} />
        </VoiceField>
      </div>

      <div className="space-y-5 rounded-3xl border-[1.5px] border-border/80 bg-background/60 p-5">
        <VoiceField id="i-health" group kind="choice" label={L('healthConcern')} help={H('healthConcern')} aside={withhold('healthConcern', L('healthConcern'))}>
          <Controller
            control={control}
            name="healthConcern"
            render={({ field }) => <ChoiceRadios idPrefix="i-health" value={field.value as string} onChange={field.onChange} options={yesNo} />}
          />
        </VoiceField>
        {health === 'yes' && (
          <VoiceField id="i-hnote" label={L('healthConcernNote')} help={H('healthConcernNote')}>
            <Textarea {...fieldAria('i-hnote', H('healthConcernNote'))} rows={3} className="min-h-24" {...register('healthConcernNote')} />
          </VoiceField>
        )}
      </div>

      <div className="space-y-5 rounded-3xl border-[1.5px] border-border/80 bg-background/60 p-5">
        <VoiceField id="i-prev" kind="choice" label={L('previousReport')} help={H('previousReport')} aside={withhold('previousReport', L('previousReport'))}>
          <Controller
            control={control}
            name="previousReport"
            render={({ field }) => (
              <OptionSelect id="i-prev" value={field.value as string} onChange={field.onChange} options={PREVIOUS_REPORTS} labelFor={(v) => t(`options.previousReport.${v}`)} placeholder={t('common.selectPlaceholder')} />
            )}
          />
        </VoiceField>
        {prev && prev !== 'NONE' && (
          <VoiceField id="i-pnote" label={L('previousReportNote')} help={H('previousReportNote')}>
            <Input {...fieldAria('i-pnote', H('previousReportNote'))} autoComplete="off" {...register('previousReportNote')} />
          </VoiceField>
        )}
      </div>

      <VoiceField id="i-wit" label={L('witnessesNote')} help={H('witnessesNote')} aside={withhold('witnesses', L('witnessesNote'))}>
        <Textarea {...fieldAria('i-wit', H('witnessesNote'))} rows={3} className="min-h-24" {...register('witnessesNote')} />
      </VoiceField>

      <VoiceField id="i-out" group kind="choice" label={L('desiredOutcomes')} help={H('desiredOutcomes')}>
        <Controller
          control={control}
          name="desiredOutcomes"
          render={({ field }) => (
            <CheckboxGroup idPrefix="i-out" value={field.value ?? []} onChange={field.onChange} options={DESIRED_OUTCOMES} labelFor={(v) => t(`options.desiredOutcome.${v}`)} />
          )}
        />
      </VoiceField>

      <p className="text-sm text-muted-foreground">{t('withhold.hint')}</p>

      <div className="flex flex-wrap justify-end gap-3">
        {onCancel && (
          <Button variant="outline" size="lg" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
        )}
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? t('common.saving') : submitLabel}
        </Button>
      </div>
    </form>
  );
}
