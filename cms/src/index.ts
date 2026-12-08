import type { Core } from "@strapi/strapi";

import { restoreModalLinks } from "../scripts/seed/restore-modal-links";
import { configureModalAdmin } from "./utils/modal-admin-configuration";
import { seed } from "../scripts/seed";
import { registerContentValidation } from "./utils/cms-validation";

const REQUIRED_ENV = {
  APP_ORIGIN: "content preview links and frontend revalidation",
  CMS_PREVIEW_SECRET: "signing content preview links",
  NUXT_REVALIDATE_SECRET: "frontend revalidation after publishing",
};

const assertEnv = (strapi: Core.Strapi) => {
  const missing = Object.entries(REQUIRED_ENV)
    .filter(([name]) => !process.env[name])
    .map(([name, purpose]) => `${name} (${purpose})`);

  if (!missing.length) {
    return;
  }

  const message = `Missing environment variables:\n${missing.join("\n")}`;

  if (process.env.NODE_ENV === "production") {
    throw new Error(message);
  }

  strapi.log.warn(`${message}\nThese features are disabled in this session.`);
};

export default {
  register({ strapi }: { strapi: Core.Strapi }) {
    assertEnv(strapi);
    strapi.customFields.register({ name: "icon", type: "string" });
    registerContentValidation(strapi);
  },
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await restoreModalLinks(strapi);
    await seed(strapi);
    await configureModalAdmin(strapi);

    let timer: NodeJS.Timeout | undefined;
    const revalidate = () => {
      const appOrigin = process.env.APP_ORIGIN;
      const revalidateSecret = process.env.NUXT_REVALIDATE_SECRET;
      if (!appOrigin || !revalidateSecret) {
        return;
      }

      if (timer) clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          const response = await fetch(`${appOrigin}/api/_revalidate`, {
            method: "POST",
            headers: {
              "x-revalidate-secret": revalidateSecret,
            },
          });

          if (!response.ok) {
            throw new Error(`Revalidation returned ${response.status}`);
          }
        } catch (error) {
          strapi.log.error("CMS content revalidation failed", error);
        }
      }, 250);
    };

    strapi.db.lifecycles.subscribe({
      models: [
        "api::page.page",
        "api::modal.modal",
        "api::translation.translation",
        "api::redirect.redirect",
        "api::global.global",
        "api::review.review",
        "api::news-item.news-item",
        "plugin::upload.file",
      ],
      afterCreate: revalidate,
      afterUpdate: revalidate,
      afterDelete: revalidate,
    });
    revalidate();
  },
};
