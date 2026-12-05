import { useTranslation } from 'react-i18next';
import { Building2, Clock, Globe, Languages, Mail, MapPin, Phone, Sparkles, User, Footprints } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ProviderListing } from '@/lib/types';
import { DAY_ORDER, isOpenNow } from '@/lib/hours';

export function ProviderCard({
  provider,
  onConnect,
  connectLabel,
  corner = 'tl',
}: {
  corner?: 'tl' | 'br';
  provider: ProviderListing;
  onConnect: () => void;
  connectLabel?: string;
}) {
  const { t, i18n } = useTranslation();
  const open = isOpenNow(provider.workingHours);
  const dayName = (d: string) => new Intl.DateTimeFormat(i18n.language, { weekday: 'short' }).format(new Date(Date.UTC(2026, 0, 5 + DAY_ORDER.indexOf(d as never))));
  const c = provider.contactChannels;

  return (
    <Card corner={corner} className="hover-lift flex h-full flex-col">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">
            {provider.type === 'ORGANIZATION' ? <Building2 aria-hidden /> : <User aria-hidden />}
            {t(`options.providerType.${provider.type}`)}
          </Badge>
          {provider.isVolunteer && <Badge variant="rose">{t('provider.volunteer')}</Badge>}
          <Badge variant={open ? 'success' : 'muted'}>
            <Clock aria-hidden />
            {open ? t('provider.openNow') : t('provider.closedNow')}
          </Badge>
        </div>
        <CardTitle>{provider.name}</CardTitle>
        <div className="flex flex-wrap gap-1.5">
          {provider.categories.map((cat) => (
            <Badge key={cat}>{t(`options.serviceCategory.${cat}`)}</Badge>
          ))}
        </div>
        {provider.whyMatch && (
          <p className="flex items-start gap-2 rounded-2xl bg-accent-soft px-3 py-2 text-sm text-accent-dark">
            <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <span className="font-semibold">{t('provider.whyMatch')}:</span> {provider.whyMatch}
            </span>
          </p>
        )}
        {provider.legalFocus && provider.legalFocus.length > 0 && (
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{t('provider.legalFocus')}:</span> {provider.legalFocus.join(', ')}
          </p>
        )}
      </CardHeader>
      <CardContent className="flex-1 space-y-3 text-sm">
        <p className="flex items-start gap-2">
          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>
            {t(`options.region.${provider.region}`)}, {provider.city}
            {provider.addressNote ? ` · ${provider.addressNote}` : ''}
          </span>
        </p>
        <p className="flex items-start gap-2">
          <Languages className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>
            <span className="sr-only">{t('provider.languages')}: </span>
            {provider.languages.map((l) => t(`options.language.${l}`)).join(', ')}
          </span>
        </p>
        <details className="rounded-2xl bg-muted/60 px-3 py-2">
          <summary className="cursor-pointer font-medium">{t('provider.hours')}</summary>
          <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-0.5">
            {DAY_ORDER.map((d) => {
              const h = provider.workingHours[d];
              return (
                <li key={d} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{dayName(d)}</span>
                  <span>{h ? `${h.open}–${h.close}` : t('provider.closed')}</span>
                </li>
              );
            })}
          </ul>
        </details>
        <div>
          <p className="mb-1 font-semibold">{t('provider.howToConnect')}</p>
          <ul className="space-y-1">
            {c.website && (
              <li className="flex items-center gap-2">
                <Globe className="size-4 text-muted-foreground" aria-hidden />
                <span className="sr-only">{t('provider.website')}: </span>
                <a className="text-primary underline-offset-2 hover:underline" href={c.website} target="_blank" rel="noreferrer noopener">
                  {c.website.replace(/^https?:\/\//, '')}
                </a>
              </li>
            )}
            {c.phone && (
              <li className="flex items-center gap-2">
                <Phone className="size-4 text-muted-foreground" aria-hidden />
                <span className="sr-only">{t('provider.phone')}: </span>
                {c.phone}
              </li>
            )}
            {c.email && (
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-muted-foreground" aria-hidden />
                <span className="sr-only">{t('provider.email')}: </span>
                {c.email}
              </li>
            )}
            {c.inPerson && (
              <li className="flex items-center gap-2">
                <Footprints className="size-4 text-muted-foreground" aria-hidden />
                <span className="sr-only">{t('provider.inPerson')}: </span>
                {c.inPerson}
              </li>
            )}
          </ul>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={onConnect}>
          {connectLabel ?? t('provider.connect')}
        </Button>
      </CardFooter>
    </Card>
  );
}
