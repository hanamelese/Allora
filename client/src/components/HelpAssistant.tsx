import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, MessageCircleQuestion, Mic, Send, Volume2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAssistant } from './assistantContext';
import { useToast } from './Toast';

interface Msg {
  role: 'user' | 'assistant';
  text: string;
}

/**
 * Help Assistant widget (SDS §7.8). Phase 1: UI shell only – no network calls.
 * Chat history lives in component memory only.
 */
export function HelpAssistant() {
  const { t } = useTranslation();
  const { open, setOpen, focusedField } = useAssistant();
  const toast = useToast();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const ask = (text: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { role: 'user', text }, { role: 'assistant', text: t('assistant.mockReply') }]);
    setDraft('');
  };

  const chips = ['chipHowWorks', 'chipShared', 'chipWithhold', 'chipWhereHelp', 'chipQuickExit'] as const;

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="fixed bottom-5 right-5 z-40">
            <Button variant="ai" size="lg" className="border-[1.5px] border-white/60 bg-gradient-to-br from-accent to-primary shadow-frost" onClick={() => setOpen(true)} aria-haspopup="dialog">
              <MessageCircleQuestion aria-hidden />
              <span>{t('assistant.open')}</span>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {open && (
          <motion.aside
            role="dialog"
            aria-modal="false"
            aria-labelledby="assistant-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.22 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-hidden border-[1.5px] border-border bg-surface/95 shadow-frost backdrop-blur-md sm:inset-y-3 sm:right-3 sm:rounded-card sm:rounded-tl-blob"
          >
            <div className="flex items-center justify-between gap-2 border-b-[1.5px] border-border/70 bg-gradient-to-br from-panel-light to-accent-soft px-6 py-5 sm:pl-12">
              <div className="flex items-center gap-2">
                <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-accent to-primary text-white shadow-soft">
                  <Bot className="size-5" aria-hidden />
                </span>
                <h2 id="assistant-title" className="text-xl font-light">
                  {t('assistant.title')}
                </h2>
              </div>
              <Button variant="ghost" size="icon" aria-label={t('common.close')} onClick={() => setOpen(false)}>
                <X aria-hidden />
              </Button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4" aria-live="polite">
              <div className="rounded-3xl rounded-tl-md border-[1.5px] border-accent/20 bg-accent-soft p-4">{t('assistant.intro')}</div>
              {focusedField && <p className="text-sm font-medium text-accent-dark">{t('assistant.askingAbout', { field: focusedField })}</p>}
              {messages.map((m, i) => (
                <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex flex-col items-start gap-1'}>
                  <div className={m.role === 'user' ? 'max-w-[85%] rounded-3xl rounded-tr-md bg-primary px-4 py-3 text-white' : 'max-w-[85%] rounded-3xl rounded-tl-md bg-muted px-4 py-3'}>
                    {m.text}
                  </div>
                  {m.role === 'assistant' && (
                    <Button variant="ghost" size="sm" onClick={() => toast(t('common.laterPhase'), 'info')}>
                      <Volume2 aria-hidden />
                      {t('assistant.readAloud')}
                    </Button>
                  )}
                </div>
              ))}
              <div className="flex flex-wrap gap-2 pt-2">
                {chips.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => ask(t(`assistant.${c}`))}
                    className="min-h-10 rounded-full border-[1.5px] border-accent/35 bg-surface px-4 py-1.5 text-sm font-medium text-accent-dark transition-colors hover:bg-accent-soft"
                  >
                    {t(`assistant.${c}`)}
                  </button>
                ))}
              </div>
            </div>

            <form
              className="space-y-2 border-t-[1.5px] border-border/70 p-4 sm:px-6"
              onSubmit={(e) => {
                e.preventDefault();
                ask(draft);
              }}
            >
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" aria-label={t('assistant.mic')} onClick={() => toast(t('common.laterPhase'), 'info')}>
                  <Mic aria-hidden />
                </Button>
                <label htmlFor="assistant-input" className="sr-only">
                  {t('assistant.placeholder')}
                </label>
                <Input id="assistant-input" ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('assistant.placeholder')} autoComplete="off" />
                <Button type="submit" variant="ai" size="icon" aria-label={t('assistant.send')}>
                  <Send aria-hidden />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">{t('assistant.historyNote')}</p>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
