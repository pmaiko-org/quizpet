import type { Core } from "@strapi/strapi";

export const cmsLinkPopulate = {
  page: { fields: ["path" as const] },
  modal: { fields: ["key" as const] },
};

export const getCmsBlockPopulate = (
  strapi: Core.Strapi,
  uid: "api::page.page" | "api::modal.modal"
) => {
  const blocks = strapi.contentTypes[uid].attributes.blocks;
  if (blocks.type !== "dynamiczone") throw new Error("Expected CMS blocks");
  return {
    on: Object.fromEntries(
      blocks.components.map(component => [
        component,
        {
          populate: Object.fromEntries(
            Object.entries(strapi.components[component].attributes)
              .filter(([, attribute]) =>
                ["component", "dynamiczone", "relation", "media"].includes(
                  attribute.type
                )
              )
              .map(([field, attribute]) => [
                field,
                attribute.type === "component" &&
                attribute.component === "shared.link"
                  ? { populate: cmsLinkPopulate }
                  : true,
              ])
          ),
        },
      ])
    ),
  };
};
