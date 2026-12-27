import { GroupFaces } from "./AnimalFace";

interface PairTableProps {
  groups: string[][];
  values: number[][];
  format: (v: number) => string;
  picked?: [number, number] | null;
  onPick?: (i: number, j: number) => void;
  /** Cells still to be worked out. The first is the one being asked now. */
  asked?: Array<[number, number]>;
}

const same = (p: [number, number] | null | undefined, i: number, j: number) =>
  !!p && ((p[0] === i && p[1] === j) || (p[0] === j && p[1] === i));

/** Every pair once: the lower half of a distance matrix, labeled with faces and tappable. */
export function PairTable({ groups, values, format, picked, onPick, asked = [] }: PairTableProps) {
  const flat = values.flatMap((row, i) => row.slice(0, i));
  const [min, max] = [Math.min(...flat), Math.max(...flat)];
  /** Close pairs are darker. The number is always printed, so shade is only a second signal. */
  const shade = (v: number) => (max === min ? 0.15 : 0.04 + 0.3 * (1 - (v - min) / (max - min)));
  const last = groups.length - 1;

  return (
    <table className="pairs">
      <caption className="visually-hidden">Distance between every pair</caption>
      <thead>
        <tr>
          <td />
          {groups.slice(0, last).map((g) => (
            <th key={g.join()} scope="col">
              <GroupFaces members={g} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {groups.slice(1).map((g, r) => {
          const i = r + 1;
          return (
            <tr key={g.join()}>
              <th scope="row">
                <GroupFaces members={g} />
              </th>
              {groups.slice(0, last).map((h, j) => {
                if (j >= i) return <td key={h.join()} />;
                const at = asked.findIndex((p) => same(p, i, j));
                if (at >= 0)
                  return (
                    <td key={h.join()}>
                      <span className={`pair${at === 0 ? " is-asked" : " is-pending"}`}>?</span>
                    </td>
                  );
                const on = same(picked, i, j);
                const style = on ? undefined : { backgroundColor: `rgba(var(--heat), ${shade(values[i][j]).toFixed(3)})` };
                return (
                  <td key={h.join()}>
                    {onPick ? (
                      <button
                        type="button"
                        className={`pair${on ? " is-picked" : ""}`}
                        style={style}
                        aria-pressed={on}
                        aria-label={`${h.join(", ")} with ${g.join(", ")}: ${format(values[i][j])}`}
                        onClick={() => onPick(i, j)}
                      >
                        {format(values[i][j])}
                      </button>
                    ) : (
                      <span className={`pair${on ? " is-picked" : ""}`} style={style}>
                        {format(values[i][j])}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
