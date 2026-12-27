import { GlossaryList } from "@/content/Glossary";

export function GlossaryPage() {
  return (
    <div className="glossary-page">
      <h1>Glossary</h1>
      <p className="lede">The words that turn up while you dig, in plain language.</p>
      <GlossaryList />
    </div>
  );
}
