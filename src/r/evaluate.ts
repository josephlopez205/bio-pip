import type { REnvironment, WebR } from "webr";
import type { Plotted, RRequest, RResult, Stored } from "./types";

/** Field and value separators for sending R's memory across as plain text. */
const FIELD = "\u001f";
const VALUE = "\u001e";

const LIST_STORED = `
vapply(ls(.env), function(n) {
  v <- get(n, envir = .env)
  kind <- if (is.numeric(v)) "number" else if (is.character(v)) "text" else if (is.logical(v)) "yesno" else "other"
  values <- if (kind == "other") class(v)[1] else as.character(v)
  paste(n, kind, paste(values, collapse = "${VALUE}"), paste(names(v), collapse = "${VALUE}"), sep = "${FIELD}")
}, "", USE.NAMES = FALSE)`;

/** Sits between the student and R's own barplot, and notes what they asked for so a task can check it. */
const DESK = `
.plot <- NULL
barplot <- function(...) {
  .plot <<- as.list(match.call(graphics:::barplot.default, as.call(c(quote(barplot), list(...)))))
  graphics::barplot(...)
}`;

const LIST_PLOT = `
if (is.null(.plot)) "" else {
  word <- function(x) if (is.character(x)) x[1] else ""
  labels <- if (is.null(.plot$names.arg)) names(.plot$height) else .plot$names.arg
  paste(paste(.plot$height, collapse = "${VALUE}"), paste(labels, collapse = "${VALUE}"), word(.plot$main), word(.plot$ylab), sep = "${FIELD}")
}`;

const list = (text: string) => (text ? text.split(VALUE) : []);
function parsePlot(row: string): Plotted | undefined {
  if (!row) return undefined;
  const [values, labels, title, side] = row.split(FIELD);
  return { values: list(values).map(Number), labels: list(labels), title, side };
}

function parseStored(row: string): Stored {
  const [name, kind, values, labels] = row.split(FIELD);
  return {
    name,
    kind: kind as Stored["kind"],
    values: values.split(VALUE),
    ...(labels ? { labels: labels.split(VALUE) } : {}),
  };
}

/** Run a student's code in a clean room, and say what R printed, stored, and thought of it. */
export async function evaluate(webR: WebR, { code, setup, check }: RRequest, picture = true): Promise<RResult> {
  const shelter = await new webR.Shelter();
  try {
    const desk = (await shelter.evalR("new.env(parent = globalenv())")) as REnvironment;
    await webR.evalRVoid(DESK, { env: desk });
    const env = await shelter.evalR("new.env(parent = environment())", { env: desk });
    if (setup) await webR.evalRVoid(setup, { env });

    const ran = await shelter.captureR(code, {
      env, withAutoprint: true, throwJsException: false, captureGraphics: picture && { width: 480, height: 360, pointsize: 14, bg: "white" },
    });
    const printed: string[] = [];
    const warnings: string[] = [];
    let error: string | undefined;
    for (const { type, data } of ran.output) {
      if (type === "stdout") printed.push(data);
      else if (type === "error" || type === "warning") {
        const text: string = await (await data.get("message")).toString();
        if (type === "error") error = text;
        else warnings.push(text);
      }
    }

    const tools = (await shelter.evalR("new.env(parent = globalenv())")) as REnvironment;
    await tools.bind(".env", env);
    const rows = (await webR.evalRRaw(LIST_STORED, "string[]", { env: tools })) as string[];

    const plot = error === undefined ? parsePlot((await webR.evalRString(LIST_PLOT, { env: desk })) as string) : undefined;

    let passed = false;
    if (check && error === undefined) {
      const judge = (await shelter.evalR("new.env(parent = .env)", { env: tools })) as REnvironment;
      await judge.bind(".value", ran.result);
      passed = await webR.evalRBoolean(`isTRUE(tryCatch({ ${check} }, error = function(e) FALSE))`, { env: judge });
    }
    return {
      printed: printed.join("\n"),
      warnings,
      error,
      stored: rows.map(parseStored),
      passed,
      ...(plot && { plot }),
      ...(plot && ran.images.length > 0 && { image: ran.images[ran.images.length - 1] }),
    };
  } finally {
    await shelter.purge();
  }
}
