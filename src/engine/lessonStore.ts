import { create } from "zustand";

interface LessonState {
  currentLessonSlug: string | null;
  currentSectionId: string | null;
  stepIndex: number;
  setLesson: (slug: string, sectionId: string) => void;
  setSection: (sectionId: string) => void;
  setStepIndex: (index: number) => void;
}

export const useLessonStore = create<LessonState>((set) => ({
  currentLessonSlug: null,
  currentSectionId: null,
  stepIndex: 0,
  setLesson: (slug, sectionId) =>
    set({ currentLessonSlug: slug, currentSectionId: sectionId, stepIndex: 0 }),
  setSection: (sectionId) => set({ currentSectionId: sectionId, stepIndex: 0 }),
  setStepIndex: (index) => set({ stepIndex: index }),
}));
