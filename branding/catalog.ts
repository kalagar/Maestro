/** Metro bundles JSON without Babel, so mobile translations are rebranded as they load. */
export const rebrandCatalog = (catalog: unknown): unknown =>
  JSON.parse(
    JSON.stringify(catalog)
      .replace(/T3([ -])Code/g, "FA$1Code")
      .replaceAll("DM Sans", "Exo 2"),
  );
