import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import type { Core } from "@strapi/strapi";
const root = resolve(__dirname, "../../src");
const schema = (path: string) =>
  JSON.parse(readFileSync(resolve(root, path), "utf8"));
export const cmsSchemas = {
  contentTypes: {
    "api::page.page": schema("api/page/content-types/page/schema.json"),
    "api::modal.modal": schema("api/modal/content-types/modal/schema.json"),
  },
  components: Object.fromEntries(
    readdirSync(resolve(root, "components/widgets"))
      .filter(file => file.endsWith(".json"))
      .map(file => [
        `widgets.${file.slice(0, -5)}`,
        schema(`components/widgets/${file}`),
      ])
  ),
} as Pick<Core.Strapi, "contentTypes" | "components">;
