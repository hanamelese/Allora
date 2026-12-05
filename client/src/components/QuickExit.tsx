import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { appConfig } from '@/lib/config';

/** Quick Exit (SDS §7.10.1): clears client storage and replaces the page with a neutral site. */
export function QuickExit() {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const exit = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      /* ignore */
    }
    qc.clear();
    // Best effort: end the session cookie without waiting.
    navigator.sendBeacon?.('/api/auth/logout', new Blob([], { type: 'application/json' }));
    window.location.replace(appConfig.quickExitUrl);
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="secondary" size="sm" onClick={exit} className="min-h-11 px-5">
          <LogOut aria-hidden />
          {t('topbar.quickExit')}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{t('topbar.quickExitTooltip')}</TooltipContent>
    </Tooltip>
  );
}
