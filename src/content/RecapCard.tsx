interface RecapCardProps {
  bullets: string[];
}

/** Three takeaways at the end of a section, each marked by a stained band (PLAN.md 3.4). */
export function RecapCard({ bullets }: RecapCardProps) {
  return (
    <section className="recap" aria-label="Recap">
      <p className="recap-title">
        <span className="tape">Take home</span>
      </p>
      <ul>
        {bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </section>
  );
}
