import { useTranslation } from 'react-i18next';
import { SlidersHorizontal } from 'lucide-react';
import { REGIONS } from '@shared/fields';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { OptionSelect } from '@/components/form';

export interface ProviderFilterValues {
  region: string;
  language: string;
  openNow: boolean;
  volunteer: boolean;
}

export const emptyProviderFilters: ProviderFilterValues = { region: '', language: '', openNow: false, volunteer: false };

/** Provider listing filters (SDS §7.5.3): region, language, open now, volunteer. */
export function ProviderFilters({ value, onChange }: { value: ProviderFilterValues; onChange: (v: ProviderFilterValues) => void }) {
  const { t } = useTranslation();
  const set = (patch: Partial<ProviderFilterValues>) => onChange({ ...value, ...patch });
  return (
    <Card className="p-5">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-medium">
        <SlidersHorizontal className="size-5" aria-hidden />
        {t('connect.filters')}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <Label htmlFor="f-region">{t('connect.filterRegion')}</Label>
          <OptionSelect id="f-region" value={value.region} onChange={(region) => set({ region })} options={REGIONS} labelFor={(v) => t(`options.region.${v}`)} placeholder={t('connect.any')} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="f-lang">{t('connect.filterLanguage')}</Label>
          <OptionSelect id="f-lang" value={value.language} onChange={(language) => set({ language })} options={['am', 'en']} labelFor={(v) => t(`options.language.${v}`)} placeholder={t('connect.any')} />
        </div>
        <div className="flex items-center gap-3 sm:pt-7">
          <Checkbox id="f-open" checked={value.openNow} onCheckedChange={(c) => set({ openNow: c === true })} />
          <Label htmlFor="f-open" className="font-normal">
            {t('connect.filterOpenNow')}
          </Label>
        </div>
        <div className="flex items-center gap-3 sm:pt-7">
          <Checkbox id="f-vol" checked={value.volunteer} onCheckedChange={(c) => set({ volunteer: c === true })} />
          <Label htmlFor="f-vol" className="font-normal">
            {t('connect.filterVolunteer')}
          </Label>
        </div>
      </div>
    </Card>
  );
}
