import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "./AppShell";
import { BurrowPage } from "./BurrowPage";
import { GardenPage } from "./GardenPage";
import { FindsPage } from "./FindsPage";
import { LessonOverviewPage } from "./LessonOverviewPage";
import { SectionPage } from "./SectionPage";
import { SandboxPage } from "./SandboxPage";
import { GlossaryPage } from "./GlossaryPage";
import { NotFound } from "./NotFound";

export function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<GardenPage />} />
          <Route path="/finds" element={<FindsPage />} />
          <Route path="/lessons/:slug" element={<LessonOverviewPage />} />
          <Route path="/lessons/:slug/burrow" element={<BurrowPage />} />
          <Route path="/lessons/:slug/sandbox" element={<SandboxPage />} />
          <Route path="/lessons/:slug/:sectionId" element={<SectionPage />} />
          <Route path="/glossary" element={<GlossaryPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
