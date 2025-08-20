import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface SessionState {
  authenticated: boolean;
  userId: string | null;
  email: string | null;
  name: string | null;
  needsOnboarding: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  clear: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      authenticated: false,
      userId: null,
      email: null,
      name: null,
      needsOnboarding: false,
      loading: false,
      refresh: async () => {
        set({ loading: true });
        try {
          const res = await fetch('/api/auth/me', { cache: 'no-store', credentials: 'include' });
          const json = await res.json();
          set({
            authenticated: !!json?.authenticated,
            userId: json?.userId ?? null,
            email: json?.email ?? null,
            name: json?.name ?? null,
            needsOnboarding: !!json?.needsOnboarding,
          });
        } finally {
          set({ loading: false });
        }
      },
      clear: () =>
        set({
          authenticated: false,
          userId: null,
          email: null,
          name: null,
          needsOnboarding: false,
        }),
    }),
    {
      name: 'session-store-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        authenticated: s.authenticated,
        userId: s.userId,
        email: s.email,
        name: s.name,
        needsOnboarding: s.needsOnboarding,
      }),
    },
  ),
);
