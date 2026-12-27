import { createRequire } from "node:module";
import type { WebR } from "webr";

/** Real R under Node, for tests and for writing outcomes.json. Its files come from node_modules, not the network. */
export async function startR(): Promise<WebR> {
  const { WebR: R } = createRequire(import.meta.url)("webr") as typeof import("webr");
  const webR = new R({ interactive: false });
  await webR.init();
  // No screen here, so plots are drawn to nowhere.
  await webR.evalRVoid("options(device = function(...) pdf(NULL))");
  return webR;
}
