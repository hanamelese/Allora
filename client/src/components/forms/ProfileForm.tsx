import { useForm, Controller, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import type { z } from 'zod';
import {
  ACCESSIBILITY_NEEDS, AGE_RANGES, LANGUAGES, REGIONS, SAFE_CONTACT_METHODS, SERVICE_CATEGORIES,
  profileInputSchema, type ProfileInput,
} from '@shared/fields';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { VoiceField, fieldAria } from '@/components/VoiceField';
import { WithholdToggle } from '@/components/WithholdToggle';
import { CheckboxGroup, ChoiceRadios, OptionSelect, errorText } from '@/components/form';
import type { AnonymityMap, Profile } from '@/lib/types';

type FormIn = z.input<typeof profileInputSchema>;

export function profileDefaults(p: Partial<Profile> | undefined, alias: string, lang: 'am' | 'en'): FormIn {
  return {
    alias: p?.alias ?? alias,
    preferredLanguage: p?.preferredLanguage ?? lang,
    region: (p?.region ?? '') as FormIn['region'],
    city: p?.city ?? '',
    fullName: p?.fullName ?? '',
    ageRange: p?.ageRange ?? '',
    safeContactMethod: p?.safeContactMethod ?? '',
    safeContactDetail: p?.safeContactDetail ?? '',
    safeContactTime: p?.safeContactTime ?? '',
    accessibilityNeeds: p?.accessibilityNeeds ?? [],
    supportNeeds: p?.supportNeeds ?? [],
    anonymity: (p?.anonymity ?? {}) as FormIn['anonymity'],
  };
}

/**
 * Survivor Profile form (SDS §6 "Profile step").
 * showWithhold: inline Withhold toggles (onboarding). The dashboard manages them in its own panel.
 */
export function ProfileForm({
  defaults,
  onSubmit,
  submitLabel,
  saving,
  showWithhold = true,
  anonymityOverride,
  serverError,
}: {
  defaults: FormIn;
  onSubmit: (v: ProfileInput) => void;
  submitLabel: string;
  saving?: boolean;
  showWithhold?: boolean;
  anonymityOverride?: AnonymityMap;
  serverError?: string | null;
}) {
  const { t } = useTranslation();
  const form = useForm<FormIn, unknown, ProfileInput>({ resolver: zodResolver(profileInputSchema) as unknown as Resolver<FormIn, unknown, ProfileInput>, defaultValues: defaults });
  const { register, control, handleSubmit, watch, formState } = form;
  const e = formState.errors;
  const method = watch('safeContactMethod') as string | null | undefined;
  const L = (k: string) => t(`fields.profile.${k}.label`);
  const H = (k: string) => t(`fields.profile.${k}.help`);

  const withhold = (key: 'city' | 'fullName' | 'ageRange' | 'safeContact' | 'accessibilityNeeds', label: string) =>
    showWithhold ? (
      <Controller
        control={control}
        name={`anonymity.${key}` as const}
        render={({ field }) => <WithholdToggle id={`withhold-${key}`} fieldLabel={label} value={field.value} onChange={field.onChange} />}
      />
    ) : null;

  return (
    <form
      noValidate
      className="space-y-7"
      onSubmit={handleSubmit((v) => onSubmit(anonymityOverride ? { ...v, anonymity: anonymityOverride as ProfileInput['anonymity'] } : v))}
    >
      <div className="grid gap-7 md:grid-cols-2">
        <VoiceField id="p-alias" label={L('alias')} help={H('alias')} required error={errorText(t, e.alias) ?? serverError ?? undefined}>
          <Input {...fieldAria('p-alias', H('alias'), e.alias?.message ?? serverError ?? undefined)} autoComplete="off" {...register('alias')} />
        </VoiceField>

        <VoiceField id="p-lang" group kind="choice" label={L('preferredLanguage')} help={H('preferredLanguage')} required error={errorText(t, e.preferredLanguage)}>
          <Controller
            control={control}
            name="preferredLanguage"
            render={({ field }) => (
              <ChoiceRadios idPrefix="p-lang" value={field.value} onChange={field.onChange} options={LANGUAGES.map((l) => ({ value: l, label: t(`options.language.${l}`) }))} />
            )}
          />
        </VoiceField>

        <VoiceField id="p-region" kind="choice" label={L('region')} help={H('region')} required error={errorText(t, e.region)}>
          <Controller
            control={control}
            name="region"
            render={({ field }) => (
              <OptionSelect
                id="p-region"
                value={field.value}
                onChange={field.onChange}
                options={REGIONS}
                labelFor={(v) => t(`options.region.${v}`)}
                placeholder={t('common.selectPlaceholder')}
                invalid={!!e.region}
                describedBy="p-region-help"
              />
            )}
          />
        </VoiceField>

        <VoiceField id="p-city" label={L('city')} help={H('city')} aside={withhold('city', L('city'))} error={errorText(t, e.city)}>
          <Input {...fieldAria('p-city', H('city'))} autoComplete="off" {...register('city')} />
        </VoiceField>

        <VoiceField id="p-fullName" label={L('fullName')} help={H('fullName')} aside={withhold('fullName', L('fullName'))} error={errorText(t, e.fullName)}>
          <Input {...fieldAria('p-fullName', H('fullName'))} autoComplete="off" {...register('fullName')} />
        </VoiceField>

        <VoiceField id="p-age" kind="choice" label={L('ageRange')} help={H('ageRange')} aside={withhold('ageRange', L('ageRange'))}>
          <Controller
            control={control}
            name="ageRange"
            render={({ field }) => (
              <OptionSelect
                id="p-age"
                value={field.value as string}
                onChange={field.onChange}
                options={AGE_RANGES}
                labelFor={(v) => t(`options.ageRange.${v}`)}
                placeholder={t('common.selectPlaceholder')}
                describedBy="p-age-help"
              />
            )}
          />
        </VoiceField>
      </div>

      <div className="space-y-5 rounded-3xl border-[1.5px] border-border/80 bg-background/60 p-5">
        <VoiceField id="p-scm" kind="choice" label={L('safeContactMethod')} help={H('safeContactMethod')} aside={withhold('safeContact', L('safeContactMethod'))}>
          <Controller
            control={control}
            name="safeContactMethod"
            render={({ field }) => (
              <OptionSelect
                id="p-scm"
                value={field.value as string}
                onChange={field.onChange}
                options={SAFE_CONTACT_METHODS}
                labelFor={(v) => t(`options.safeContactMethod.${v}`)}
                placeholder={t('common.selectPlaceholder')}
                describedBy="p-scm-help"
              />
            )}
          />
        </VoiceField>
        {method && method !== 'NONE' && (
          <div className="grid gap-5 md:grid-cols-2">
            <VoiceField id="p-scd" label={L('safeContactDetail')} help={H('safeContactDetail')} error={errorText(t, e.safeContactDetail)}>
              <Input {...fieldAria('p-scd', H('safeContactDetail'))} autoComplete="off" {...register('safeContactDetail')} />
            </VoiceField>
            <VoiceField id="p-sct" label={L('safeContactTime')} help={H('safeContactTime')} error={errorText(t, e.safeContactTime)}>
              <Input {...fieldAria('p-sct', H('safeContactTime'))} autoComplete="off" {...register('safeContactTime')} />
            </VoiceField>
          </div>
        )}
      </div>

      <VoiceField id="p-acc" group kind="choice" label={L('accessibilityNeeds')} help={H('accessibilityNeeds')} aside={withhold('accessibilityNeeds', L('accessibilityNeeds'))}>
        <Controller
          control={control}
          name="accessibilityNeeds"
          render={({ field }) => (
            <CheckboxGroup idPrefix="p-acc" value={field.value ?? []} onChange={field.onChange} options={ACCESSIBILITY_NEEDS} labelFor={(v) => t(`options.accessibilityNeed.${v}`)} columns={3} />
          )}
        />
      </VoiceField>

      <VoiceField id="p-sup" group kind="choice" label={L('supportNeeds')} help={H('supportNeeds')}>
        <Controller
          control={control}
          name="supportNeeds"
          render={({ field }) => (
            <CheckboxGroup idPrefix="p-sup" value={field.value ?? []} onChange={field.onChange} options={SERVICE_CATEGORIES} labelFor={(v) => t(`options.serviceCategory.${v}`)} />
          )}
        />
      </VoiceField>

      {showWithhold && <p className="text-sm text-muted-foreground">{t('withhold.hint')}</p>}

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? t('common.saving') : submitLabel}
        </Button>
      </div>
    </form>
  );
}
