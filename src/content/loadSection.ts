import { lazy, type ComponentType } from "react";

// Vite resolves this glob at build time; each entry is a lazy loader for one
// compiled MDX module, keyed by its path relative to the project root.
const sectionModules = import.meta.glob(["/lessons/*/[0-9]*.mdx", "!/lessons/_template/**"]);

/**
 * Lazily loads the MDX component for a lesson section. Path convention
 * mirrors lesson.config.ts: `lessons/<slug>/<file>`.
 */
export function loadSectionComponent(slug: string, file: string) {
  const key = `/lessons/${slug}/${file}`;
  const importer = sectionModules[key];
  if (!importer) {
    throw new Error(`No MDX file found for ${key}`);
  }
  return lazy(() => importer() as Promise<{ default: ComponentType }>);
}
