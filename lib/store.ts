import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ProgressState {
  completedLevels: number[];
  completeLevel: (id: number) => void;
  clear: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLevels: [],
      completeLevel: (id) =>
        set((state) => ({
          completedLevels: state.completedLevels.includes(id)
            ? state.completedLevels
            : [...state.completedLevels, id],
        })),
      clear: () => set({ completedLevels: [] }),
    }),
    { name: "gsap-academy-progress" }
  )
);
