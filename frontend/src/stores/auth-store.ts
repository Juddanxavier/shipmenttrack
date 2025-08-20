import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type AuthMethod = 'email' | 'phone' | 'oauth';

interface AuthState {
  method: AuthMethod;
  identifier: string; // email, phone number, or oauth provider
  userId: string;
  otp: string;
  phrase: string;
  error: string | null;
  loading: boolean;
  step: 1 | 2 | 3; // 1: input, 2: otp, 3: success
  oauthProvider: string | null;
  setMethod: (method: AuthMethod) => void;
  setIdentifier: (id: string) => void;
  setUserId: (id: string) => void;
  setOtp: (otp: string) => void;
  setPhrase: (phrase: string) => void;
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
  setStep: (step: 1 | 2 | 3) => void;
  setOauthProvider: (provider: string | null) => void;
  reset: () => void;
}

export const useAuthstore = create<AuthState>()(
  persist(
    (set) => ({
      method: 'email',
      identifier: '',
      userId: '',
      otp: '',
      phrase: '',
      error: null,
      loading: false,
      step: 1,
      oauthProvider: null,
      setMethod: (method: AuthMethod) => set({ method }),
      setIdentifier: (id: string) => set({ identifier: id }),
      setUserId: (id: string) => set({ userId: id }),
      setOtp: (otp: string) => set({ otp }),
      setPhrase: (phrase: string) => set({ phrase }),
      setError: (error: string | null) => set({ error }),
      setLoading: (loading: boolean) => set({ loading }),
      setStep: (step: 1 | 2 | 3) => set({ step }),
      setOauthProvider: (provider: string | null) => set({ oauthProvider: provider }),
      reset: () =>
        set({
          method: 'email',
          identifier: '',
          userId: '',
          otp: '',
          phrase: '',
          error: null,
          loading: false,
          step: 1,
          oauthProvider: null,
        }),
    }),
    {
      name: 'auth-store-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        method: state.method,
        identifier: state.identifier,
        userId: state.userId,
        oauthProvider: state.oauthProvider,
      }),
    },
  ),
);
