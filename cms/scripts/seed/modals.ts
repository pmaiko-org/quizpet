import type { Core } from "@strapi/strapi";
import { widgetTranslations } from "./translations";

const feedbackTranslations = (locale: "uk" | "en") => {
  const values = widgetTranslations("widgets.feedback-widget", locale);
  return {
    name: values.name!,
    email: values.email!,
    message: values.message!,
    submit: values.submit!,
    success: values.success!,
    error: values.error!,
    invalid: values.invalid!,
    discard: values.discard!,
    sending: values.sending!,
  };
};
export const seedModals = async (strapi: Core.Strapi) => {
  const documents = strapi.documents("api::modal.modal");
  let documentId: string | undefined;
  for (const locale of ["uk", "en"] as const) {
    const existing = await documents.findFirst({
      locale,
      status: "draft",
      filters: { key: "feedback" },
    });
    if (existing) {
      documentId = existing.documentId;
      continue;
    }
    const data = {
      key: "feedback",
      title: locale === "uk" ? "Зворотний зв’язок" : "Contact us",
      autoShow: false,
      audience: "all" as const,
      frequency: "session" as const,
      display: {
        desktopSize: "md" as const,
        mobileSize: "fullscreen" as const,
        desktopAnimation: "fade" as const,
        mobileAnimation: "slide-up" as const,
      },
      blocks: [
        {
          __component: "widgets.feedback-widget" as const,
          translations: feedbackTranslations(locale),
        },
      ],
    };
    const modal = documentId
      ? await documents.update({ documentId, locale, data })
      : await documents.create({ locale, data });
    if (!modal) throw new Error("Unable to seed feedback modal");
    documentId = modal.documentId;
    await documents.publish({ documentId, locale });
  }
  for (const locale of ["uk", "en"] as const) {
    for (const status of ["draft", "published"] as const) {
      const pages = await strapi.documents("api::page.page").findMany({
        locale,
        status,
        populate: { blocks: { populate: "*" } },
        limit: -1,
      });
      for (const page of pages) {
        let index = 0;
        for (const block of (page.blocks ?? []) as unknown as {
          id: number;
          __component: string;
          instanceKey?: string;
        }[]) {
          if (block.__component !== "widgets.sets-list-widget") continue;
          index++;
          if (!block.instanceKey)
            await strapi.db.query(block.__component).update({
              where: { id: block.id },
              data: {
                instanceKey: index === 1 ? "sets-list" : `sets-list-${index}`,
              },
            });
        }
      }
      const page = await strapi.documents("api::page.page").findFirst({
        locale,
        status,
        filters: { routeName: "index" },
        populate: { blocks: { populate: "*" } },
      });
      for (const block of (page?.blocks ?? []) as unknown as {
        id: number;
        __component: string;
        feedbackLink?: unknown;
      }[]) {
        if (
          !["widgets.hero-widget", "widgets.callout-widget"].includes(
            block.__component
          ) ||
          block.feedbackLink
        )
          continue;
        await strapi.db.transaction(async () => {
          const link = await strapi.db.query("shared.link").create({
            data: {
              label: locale === "uk" ? "Написати нам" : "Contact us",
              modal: (
                await strapi.db
                  .query("api::modal.modal")
                  .findOne({
                    where: {
                      key: "feedback",
                      locale,
                      publishedAt:
                        status === "published" ? { $notNull: true } : null,
                    },
                  })
              )?.id,
              isExternal: false,
              icon: "i-lucide-mail",
            },
          });
          await strapi.db.query(block.__component).update({
            where: { id: block.id },
            data: {
              feedbackLink: {
                id: link.id,
                __pivot: {
                  field: "feedbackLink",
                  component_type: "shared.link",
                },
              },
            },
          });
        });
      }
    }
  }
};
