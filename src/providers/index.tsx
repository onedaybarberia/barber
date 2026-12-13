"use client";

/**
 * AppProviders wraps the entire app with all client-side context providers.
 * Add new providers here (session, toast, booking store, etc.)
 * Server components don't need to be wrapped.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Phase 2: <SessionProvider><ToastProvider>{children}</ToastProvider></SessionProvider> */}
      {children}
    </>
  );
}
