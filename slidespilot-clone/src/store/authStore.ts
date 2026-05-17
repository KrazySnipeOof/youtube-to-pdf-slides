import { create } from "zustand";

type AuthState = {
  creditsHint: number | null;
  setCreditsHint: (n: number | null) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  creditsHint: null,
  setCreditsHint: (n) => set({ creditsHint: n }),
}));
