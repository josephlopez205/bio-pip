import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsState {
  reduceMotion: boolean;
  soundOn: boolean;
  pipEnabled: boolean;
  setReduceMotion: (v: boolean) => void;
  setSoundOn: (v: boolean) => void;
  setPipEnabled: (v: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      reduceMotion: false,
      soundOn: false,
      pipEnabled: true,
      setReduceMotion: (v) => set({ reduceMotion: v }),
      setSoundOn: (v) => set({ soundOn: v }),
      setPipEnabled: (v) => set({ pipEnabled: v }),
    }),
    { name: "pip-bio-garden:settings" }
  )
);
