import type { ReactNode } from "react";
import { IconBone, IconForward } from "@/lib/icons";

interface DigDeeperProps {
  title: string;
  children: ReactNode;
}

/** Optional math: the full equation and a worked example, one click away (PLAN.md 3.4). */
export function DigDeeper({ title, children }: DigDeeperProps) {
  return (
    <details className="dig">
      <summary>
        <IconBone size={24} className="dig-bone" />
        <span>
          Dig deeper: <strong>{title}</strong>
        </span>
        <IconForward size={18} className="dig-chevron" />
      </summary>
      <div className="dig-body">{children}</div>
    </details>
  );
}
