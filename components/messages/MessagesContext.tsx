"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

interface MessagesContextValue {
  open: boolean;
  openMessages: () => void;
  // restoreFocus: false when the user closed it by clicking somewhere else,
  // so focus stays where they clicked.
  closeMessages: (options?: { restoreFocus?: boolean }) => void;
  toggleMessages: () => void;
}

const MessagesContext = createContext<MessagesContextValue | null>(null);

// One DM panel for the whole site: the pill, the profile's Message button,
// the Contact highlight and the nav's Messages item all open it.
export function MessagesProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  // Focus goes back to whatever opened the panel.
  const openerRef = useRef<HTMLElement | null>(null);

  const openMessages = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) openerRef.current = document.activeElement;
    setOpen(true);
  }, []);
  const closeMessages = useCallback(({ restoreFocus = true }: { restoreFocus?: boolean } = {}) => {
    setOpen(false);
    const opener = openerRef.current;
    openerRef.current = null;
    if (restoreFocus) requestAnimationFrame(() => opener?.isConnected && opener.focus());
  }, []);
  const toggleMessages = useCallback(() => {
    if (open) closeMessages();
    else openMessages();
  }, [open, openMessages, closeMessages]);

  const value = useMemo(
    () => ({ open, openMessages, closeMessages, toggleMessages }),
    [open, openMessages, closeMessages, toggleMessages],
  );
  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>;
}

export function useMessagesOptional(): MessagesContextValue | null {
  return useContext(MessagesContext);
}

export function useMessages(): MessagesContextValue {
  const ctx = useContext(MessagesContext);
  if (!ctx) throw new Error("useMessages must be used inside <MessagesProvider>");
  return ctx;
}

// For server components (e.g. the profile header) that need an opener.
export function OpenMessagesButton({ className, children, label }: { className?: string; children: React.ReactNode; label?: string }) {
  const { openMessages } = useMessages();
  return (
    <button type="button" onClick={openMessages} aria-label={label} data-messages-opener className={className}>
      {children}
    </button>
  );
}
