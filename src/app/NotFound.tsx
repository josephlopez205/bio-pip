import { Link } from "react-router-dom";
import { PipFigure } from "@/pip/PipFigure";

export function NotFound({ what = "page" }: { what?: string }) {
  return (
    <div className="notfound">
      <PipFigure variant="peek" expression="thinking" size={140} />
      <h1>This well is empty.</h1>
      <p>Pip sniffed around but couldn't find that {what}. It may have moved, or the link has a typo.</p>
      <Link className="btn btn--primary" to="/">
        Back to the gel
      </Link>
    </div>
  );
}
