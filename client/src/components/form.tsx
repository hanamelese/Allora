import type { FieldError } from 'react-hook-form';
import type { TFunction } from 'i18next';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { cn } from '@/lib/utils';

/** Translate a zod/RHF error into plain-language copy. */
export function errorText(t: TFunction, err?: FieldError | { message?: string; type?: string }): string | undefined {
  if (!err) return undefined;
  const msg = err.message ?? '';
  if (/at least 6/i.test(msg)) return t('errors.passcodeShort');
  if (/letters, numbers/i.test(msg)) return t('errors.aliasFormat');
  if (/at most|too_big/i.test(msg)) return t('errors.tooLong');
  if (/Required|invalid_type|Expected|at least|Invalid enum/i.test(msg) || err.type === 'required') return t('errors.required');
  return t('errors.invalid');
}

export function OptionSelect({
  id,
  value,
  onChange,
  options,
  labelFor,
  placeholder,
  invalid,
  describedBy,
}: {
  id: string;
  value: string | null | undefined;
  onChange: (v: string) => void;
  options: readonly string[];
  labelFor: (v: string) => string;
  placeholder: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  return (
    <NativeSelect id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined} aria-describedby={describedBy}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {labelFor(o)}
        </option>
      ))}
    </NativeSelect>
  );
}

export function CheckboxGroup({
  idPrefix,
  value,
  onChange,
  options,
  labelFor,
  columns = 2,
}: {
  idPrefix: string;
  value: string[];
  onChange: (v: string[]) => void;
  options: readonly string[];
  labelFor: (v: string) => string;
  columns?: 1 | 2 | 3;
}) {
  return (
    <div className={cn('grid gap-2', columns === 2 && 'sm:grid-cols-2', columns === 3 && 'sm:grid-cols-3')}>
      {options.map((o) => {
        const checked = value.includes(o);
        const id = `${idPrefix}-${o}`;
        return (
          <div key={o} className={cn('flex min-h-12 items-center gap-3 rounded-2xl border px-4 py-2 transition-colors', checked ? 'border-primary bg-primary-soft' : 'border-input bg-surface')}>
            <Checkbox id={id} checked={checked} onCheckedChange={(c) => onChange(c ? [...value, o] : value.filter((x) => x !== o))} />
            <Label htmlFor={id} className="flex-1 cursor-pointer font-normal">
              {labelFor(o)}
            </Label>
          </div>
        );
      })}
    </div>
  );
}

export function ChoiceRadios({
  idPrefix,
  value,
  onChange,
  options,
  invalid,
}: {
  idPrefix: string;
  value: string | undefined;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  invalid?: boolean;
}) {
  return (
    <RadioGroup value={value ?? ''} onValueChange={onChange} className="flex flex-wrap gap-2" aria-invalid={invalid || undefined}>
      {options.map((o) => {
        const id = `${idPrefix}-${o.value}`;
        const checked = value === o.value;
        return (
          <div key={o.value} className={cn('flex min-h-12 items-center gap-3 rounded-full border px-5 py-2', checked ? 'border-primary bg-primary-soft' : 'border-input bg-surface')}>
            <RadioGroupItem id={id} value={o.value} />
            <Label htmlFor={id} className="cursor-pointer font-normal">
              {o.label}
            </Label>
          </div>
        );
      })}
    </RadioGroup>
  );
}

/** Convert null/boolean form values for yes/no radios. */
export const boolToChoice = (v: boolean | null | undefined) => (v === true ? 'yes' : v === false ? 'no' : '');
