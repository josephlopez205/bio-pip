import { GlossaryList } from "@/content/Glossary";

export function GlossaryPage() {
  return (
    <div className="glossary-page">
      <h1>Glossary</h1>
      <p className="glossary-lede">The words that show up on the gel, in plain language.</p>
      <GlossaryList />
    </div>
  );
}
