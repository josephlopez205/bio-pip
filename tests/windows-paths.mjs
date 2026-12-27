/** webR's Node worker imports files by path, which Node refuses on Windows ("C:\..."). Turn those into file URLs. */
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

registerHooks({
  resolve: (specifier, context, next) =>
    next(context.conditions?.includes("import") && /^[a-z]:[\\/]/i.test(specifier) ? pathToFileURL(specifier).href : specifier, context),
});
