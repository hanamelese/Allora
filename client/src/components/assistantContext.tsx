import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

interface AssistantState {
  open: boolean;
  focusedField: string | null;
  setOpen: (open: boolean) => void;
  askAbout: (fieldLabel: string) => void;
}

const AssistantContext = createContext<AssistantState | null>(null);

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const askAbout = useCallback((fieldLabel: string) => {
    setFocusedField(fieldLabel);
    setOpen(true);
  }, []);
  const value = useMemo(() => ({ open, focusedField, setOpen, askAbout }), [open, focusedField, askAbout]);
  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}

export function useAssistant() {
  const ctx = useContext(AssistantContext);
  if (!ctx) throw new Error('useAssistant must be used inside AssistantProvider');
  return ctx;
}
