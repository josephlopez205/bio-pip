import type { ReactNode } from "react";
import { IconBone, IconForward } from "@/lib/icons";

interface DigDeeperProps {
  title: string;
  children: ReactNode;
}

/** Optional math: the full equation and a worked example, one click away . */
export function DigDeeper({ title, children }: DigDeeperProps) {
  return (
    <details className="more">
      <summary>
        <IconBone size={24} />
        <span>
          Dig deeper: <strong>{title}</strong>
        </span>
        <IconForward size={18} className="more-arrow" />
      </summary>
      <div className="more-body">{children}</div>
    </details>
  );
}
