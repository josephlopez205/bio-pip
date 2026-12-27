import { withCode } from "@/lib/withCode";

/** The takeaways at the end of a section. */
export function RecapCard({ bullets }: { bullets: string[] }) {
  return (
    <ul className="recap">
      {bullets.map((b) => (
        <li key={b}>
          <span>{withCode(b)}</span>
        </li>
      ))}
    </ul>
  );
}
