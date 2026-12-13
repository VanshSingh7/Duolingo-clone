"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface PreferencesState {
  darkMode: boolean;
  soundEnabled: boolean;
  setDarkMode: (value: boolean) => void;
  toggleDarkMode: () => void;
  setSoundEnabled: (value: boolean) => void;
  toggleSoundEnabled: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      darkMode: false,
      soundEnabled: true,
      setDarkMode: (darkMode) => set({ darkMode }),
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      toggleSoundEnabled: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
    }),
    {
      name: "duo_preferences",
    }
  )
);
