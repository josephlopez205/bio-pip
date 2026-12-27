import { useProgressStore } from "@/engine/progressStore";
import { DAILY_GOAL, dayKey, weekOf } from "@/engine/rewards";
import { IconPaw } from "@/lib/icons";

const DAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Today's rounds and this week's walks. Nothing here ever counts down or gets taken away. */
export function DayGoal() {
  const rounds = useProgressStore((s) => s.rounds);
  const now = new Date();
  const today = dayKey(now);
  const done = rounds[today] ?? 0;
  const week = weekOf(now);
  const walks = week.filter((d) => rounds[d]).length;

  return (
    <section className="day" aria-label="Today and this week">
      <div className="day-goal">
        <p>{done >= DAILY_GOAL ? "Today’s goal is done!" : `${done} of ${DAILY_GOAL} rounds today`}</p>
        <span className="day-meter" aria-hidden="true">
          {Array.from({ length: DAILY_GOAL }, (_, i) => (
            <i key={i} className={i < done ? "is-done" : undefined} />
          ))}
        </span>
      </div>
      <div className="day-walks">
        <p>{walks === 0 ? "No walks yet this week" : `${walks} walk${walks === 1 ? "" : "s"} this week`}</p>
        <ol>
          {week.map((d, i) => (
            <li key={d} className={`${rounds[d] ? "is-done" : ""}${d === today ? " is-today" : ""}`}>
              <IconPaw size={24} />
              <span aria-hidden="true">{DAY[i][0]}</span>
              <span className="visually-hidden">
                {DAY[i]}
                {d === today ? ", today" : ""}: {rounds[d] ? "walked" : "no walk"}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
