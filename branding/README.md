# FA Code branding

This fork of T3 Code ships as **FA Code**, in the foobar Agency brand. Source files keep upstream's
name so that rebases do not conflict on it; the name changes when the app is bundled.

| What                                   | Where                                                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Name and wordmark in bundled code      | `rebrand.ts` (web, server, desktop, Nitro), `babel.cjs` + `catalog.ts` (Metro), `node-hook.mjs` (dev server) |
| Native files, manifests, icons, splash | `apply.mjs`                                                                                                  |
| Icon artwork                           | `generate-icons.mjs` renders `icons/`; `icons/welcome/` is hand-tinted                                       |
| Default theme                          | `packages/shared/src/foobarTheme.ts`, mirrored for web in `apps/web/src/foobar.css`                          |

## After rebasing on upstream

`.vite-hooks/post-rewrite` runs `apply.mjs` for you and tells you if anything needs committing.

- Conflict in a file `apply.mjs` rewrites: take upstream's version and carry on. The script redoes ours.
- Conflict on a hook line (`rebrand…`, `foobar…`): keep upstream's change and our line.
- To verify at any time: `node branding/apply.mjs --check && node --test 'branding/*.test.mjs'`.

If GT changes how it hashes messages, the test fails. Without that hash patch, translated messages
that contain the app name would fall back to English.

## Left alone on purpose

Bundle ids, the `t3code://` scheme, `~/.t3`, `T3CODE_*` variables and the `t3` command, because
changing them breaks existing installs, data and pairing. T3 Connect and T3 Chat are upstream's own
products. `LICENSE` and `TRADEMARK.md` must stay as they are.
