import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const cmsRoot = resolve(import.meta.dirname, "..");
const frontendTypesRoot = resolve(cmsRoot, "../frontend/app/core/cms/types");

const files = ["contentTypes.d.ts", "components.d.ts"];

for (const file of files) {
  const source = readFileSync(resolve(cmsRoot, "types/generated", file), "utf8")
    .replace(/(["'])@strapi\/strapi\1/g, '$1@strapi/types$1');
  const destination = resolve(
    frontendTypesRoot,
    file.replace(".d.ts", ".generated.d.ts")
  );

  writeFileSync(destination, source);
}
