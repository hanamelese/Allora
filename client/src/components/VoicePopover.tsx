import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AudioLines } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

export const VOICE_KEY = 'sb_voice_am';

/** Voice popover (SDS §7.9): Amharic voice choice. UI only in Phase 1. */
export function VoicePopover() {
  const { t } = useTranslation();
  const [voice, setVoice] = useState<string>(() => {
    try {
      return localStorage.getItem(VOICE_KEY) ?? 'am-ET-MekdesNeural';
    } catch {
      return 'am-ET-MekdesNeural';
    }
  });
  const choose = (v: string) => {
    setVoice(v);
    try {
      localStorage.setItem(VOICE_KEY, v);
    } catch {
      /* ignore */
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="min-h-10">
          <AudioLines aria-hidden />
          <span className="hidden sm:inline">{t('topbar.voice')}</span>
          <span className="sr-only sm:hidden">{t('topbar.voice')}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <h2 className="mb-3 text-base font-semibold">{t('topbar.voiceTitle')}</h2>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-muted-foreground">{t('topbar.voiceAmharic')}</legend>
          <RadioGroup value={voice} onValueChange={choose}>
            {[
              ['am-ET-MekdesNeural', t('topbar.voiceMekdes')],
              ['am-ET-AmehaNeural', t('topbar.voiceAmeha')],
            ].map(([value, label]) => (
              <div key={value} className="flex items-center gap-3">
                <RadioGroupItem id={`voice-${value}`} value={value} />
                <Label htmlFor={`voice-${value}`} className="font-normal">
                  {label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </fieldset>
        <p className="mt-3 text-sm text-muted-foreground">
          {t('topbar.voiceEnglish')}: {t('topbar.voiceEnglishConfigured')}
        </p>
      </PopoverContent>
    </Popover>
  );
}
