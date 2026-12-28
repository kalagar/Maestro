import { FITTED_LOGO_PATH, FITTED_LOGO_VIEWBOX } from "./logo.ts";

/**
 * Swaps upstream's name and wordmark for ours while bundling, so source files keep upstream's
 * text and rebases never conflict on it.
 */
const PRODUCT_NAME = /T3([ -])Code/g;
const SHORT_NAME = /(["'`>])T3(?=["'`<])/g;
const WORDMARK_PATH = /M33\.4509[ ,]93V47\.56H15\.5309[^"'`\\]*/g;
const WORDMARK_VIEWBOX = "15.5309 37 94.3941 56.96";
// These hold upstream's old desktop profile folder names, which migration has to find on disk.
const LEGACY_NAMES = /[\\/](?:DesktopUserData|DesktopLegacyLocalStorage)\.ts/;
// GT looks translations up by a hash of the English source, which upstream computed with its name.
const GT_HASH_INPUT = "utf8ToBytes(string)";

export const rebrand = (text: string): string =>
  text
    .replaceAll("<strong>T3</strong> Code", "<strong>FA</strong> Code")
    .replace(PRODUCT_NAME, "FA$1Code")
    .replaceAll("DM Sans", "Exo 2")
    .replace(SHORT_NAME, "$1FA")
    .replace(WORDMARK_PATH, FITTED_LOGO_PATH)
    .replaceAll(WORDMARK_VIEWBOX, FITTED_LOGO_VIEWBOX);

export const rebrandSource = (code: string, id: string): string => {
  if (LEGACY_NAMES.test(id)) return code;
  if (!/[\\/]node_modules[\\/]/.test(id)) return rebrand(code);
  return /[\\/]generaltranslation[\\/]/.test(id)
    ? code.replaceAll(GT_HASH_INPUT, 'utf8ToBytes(string.replace(/FA([ -])Code/g, "T3$1Code"))')
    : code;
};

/** Works as a Rolldown plugin for the server, desktop and Nitro mobile bundles. */
export const rebrandPlugin = () => ({
  name: "foobar:rebrand",
  transform(code: string, id: string) {
    const next = rebrandSource(code, id);
    return next === code ? null : { code: next, map: null };
  },
});

/** Runs after GT's compiler has hashed the original messages. Tests keep upstream's name. */
export const rebrandVitePlugin = () => ({
  ...rebrandPlugin(),
  enforce: "post" as const,
  apply: (_config: unknown, env: { readonly mode: string }) => env.mode !== "test",
  config: () => ({ optimizeDeps: { rolldownOptions: { plugins: [rebrandPlugin()] } } }),
  transformIndexHtml: { order: "post" as const, handler: rebrand },
});

export default rebrandPlugin;
