import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CircleHelp, Mic, Volume2, BookOpenText } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from './Toast';
import { useAssistant } from './assistantContext';
import { cn } from '@/lib/utils';

interface VoiceFieldProps {
  id: string;
  label: string;
  help?: string;
  required?: boolean;
  error?: string;
  /** "text" fields get microphone and read-back; "choice" fields get label read-back only. */
  kind?: 'text' | 'choice';
  /** Rendered to the right of the label, e.g. a WithholdToggle. */
  aside?: ReactNode;
  /** Render as a fieldset with legend (for radio/checkbox groups). */
  group?: boolean;
  children: ReactNode;
  className?: string;
}

function IconAction({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="iconSm" aria-label={label} onClick={onClick} className="text-muted-foreground hover:text-primary">
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * VoiceField (SDS §7.9): label, help text, "Ask about this field", microphone and read-back controls.
 * Phase 1: controls are UI only – speech services arrive in Phase 3.
 */
export function VoiceField({ id, label, help, required, error, kind = 'text', aside, group, children, className }: VoiceFieldProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const { askAbout } = useAssistant();
  const later = () => toast(t('common.laterPhase'), 'info');
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  const labelContent = (
    <>
      {label}
      {required ? (
        <span className="ml-1 text-danger" aria-hidden>
          *
        </span>
      ) : (
        <span className="ml-2 text-sm font-normal text-muted-foreground">({t('common.optional')})</span>
      )}
      {required && <span className="sr-only"> ({t('common.required')})</span>}
    </>
  );

  const Wrapper = group ? 'fieldset' : 'div';

  return (
    <Wrapper className={cn('space-y-2', className)} aria-describedby={group ? [helpId, errorId].filter(Boolean).join(' ') || undefined : undefined}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex min-w-0 items-center gap-1">
          {group ? <legend className="text-base font-semibold leading-snug">{labelContent}</legend> : <Label htmlFor={id}>{labelContent}</Label>}
          <IconAction label={t('voice.ask', { field: label })} onClick={() => askAbout(label)}>
            <CircleHelp aria-hidden />
          </IconAction>
        </div>
        <div className="flex items-center gap-0.5">
          {kind === 'text' && (
            <>
              <IconAction label={t('voice.mic', { field: label })} onClick={later}>
                <Mic aria-hidden />
              </IconAction>
              <IconAction label={t('voice.readBack', { field: label })} onClick={later}>
                <Volume2 aria-hidden />
              </IconAction>
            </>
          )}
          <IconAction label={t('voice.readLabel', { field: label })} onClick={later}>
            <BookOpenText aria-hidden />
          </IconAction>
          {aside}
        </div>
      </div>
      {help && (
        <p id={helpId} className="text-sm text-muted-foreground">
          {help}
        </p>
      )}
      {children}
      {error && (
        <p id={errorId} role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </Wrapper>
  );
}

/** aria attributes to spread onto the control inside a VoiceField. */
export function fieldAria(id: string, help?: string, error?: string) {
  return {
    id,
    'aria-describedby': [help ? `${id}-help` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined,
    'aria-invalid': error ? true : undefined,
  } as const;
}
