import { z } from "zod";

import {
  globalTranslationsSchema,
  translationMessagesSchema,
  widgetTranslationKeys,
} from "./translations";

export const cmsLocaleSchema = z.string().min(2);

export const cmsLocaleSettingSchema = z.object({
  code: cmsLocaleSchema,
  name: z.string(),
  isDefault: z.boolean(),
});

export const cmsMediaSchema = z
  .object({
    url: z.string(),
    alternativeText: z.string().nullable().optional(),
    width: z.number().nullable().optional(),
    height: z.number().nullable().optional(),
  })
  .nullable();

export const cmsSeoSchema = z.object({
  metaTitle: z.string(),
  metaDescription: z.string(),
  ogImage: cmsMediaSchema.optional(),
  canonicalUrl: z.string().nullable().optional(),
  noIndex: z.boolean(),
});

export const cmsLinkSchema = z.object({
  label: z.string(),
  path: z.string(),
  isExternal: z.boolean(),
  icon: z.string().nullable().optional(),
  modalKey: z.string().nullable().optional(),
});

const blocksBodySchema = z.array(z.record(z.string(), z.unknown()));

const heroWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.hero-widget"),
  eyebrow: z.string().nullable().optional(),
  title: z.string(),
  summary: z.string(),
  imageUrl: z.string(),
  imageAlt: z.string(),
  primaryLink: cmsLinkSchema.nullable().optional(),
  secondaryLink: cmsLinkSchema.nullable().optional(),
  feedbackLink: cmsLinkSchema.nullable().optional(),
});

const featureGridWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.feature-grid-widget"),
  eyebrow: z.string().nullable().optional(),
  title: z.string(),
  summary: z.string().nullable().optional(),
  anchor: z.string().nullable().optional(),
  items: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      description: z.string(),
      icon: z.string(),
    })
  ),
  variant: z.enum(["cards", "steps"]),
  tone: z.enum(["default", "tinted"]),
});

const spotlightWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.spotlight-widget"),
  eyebrow: z.string().nullable().optional(),
  title: z.string(),
  summary: z.string(),
  imageUrl: z.string(),
  imageAlt: z.string(),
  orientation: z.enum(["image-left", "image-right"]),
  accent: z.enum(["blue", "amber", "green"]),
  primaryLink: cmsLinkSchema.nullable().optional(),
});

const sliderWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.slider-widget"),
  eyebrow: z.string().nullable().optional(),
  title: z.string(),
  summary: z.string().nullable().optional(),
  slides: z.array(
    z.object({
      id: z.number(),
      eyebrow: z.string().nullable().optional(),
      title: z.string(),
      description: z.string(),
      imageUrl: z.string(),
      imageAlt: z.string(),
      icon: z.string(),
    })
  ),
  autoplay: z.boolean(),
});

const reviewsWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.reviews-widget"),
  title: z.string(),
  summary: z.string().nullable().optional(),
  emptyText: z.string(),
  limit: z.number().int().min(1).max(12),
  items: z.array(
    z.object({
      documentId: z.string(),
      author: z.string(),
      role: z.string().nullable().optional(),
      quote: z.string(),
      rating: z.number().int().min(1).max(5),
    })
  ),
});

const newsWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.news-widget"),
  title: z.string(),
  summary: z.string().nullable().optional(),
  emptyText: z.string(),
  limit: z.number().int().min(0).max(100),
  allNewsLink: cmsLinkSchema.nullable().optional(),
  pagination: z
    .object({
      page: z.number().int().positive(),
      pageSize: z.number().int().positive(),
      total: z.number().int().nonnegative(),
    })
    .nullable(),
  items: z.array(
    z.object({
      documentId: z.string(),
      title: z.string(),
      summary: z.string(),
      date: z.string(),
      path: z.string(),
      image: cmsMediaSchema,
    })
  ),
});

const newsDetailWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.news-detail-widget"),
  backLabel: z.string(),
  backPath: z.string(),
  article: z.object({
    documentId: z.string(),
    title: z.string(),
    summary: z.string(),
    date: z.string(),
    image: cmsMediaSchema,
    body: blocksBodySchema,
  }),
});

const studyRhythmWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.study-rhythm-widget"),
  eyebrow: z.string(),
  title: z.string(),
  summary: z.string(),
  cardLabel: z.string(),
  cardFront: z.string(),
  cardBack: z.string(),
  primaryLink: cmsLinkSchema.nullable().optional(),
});

const headingWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.heading-widget"),
  eyebrow: z.string().nullable().optional(),
  title: z.string(),
  summary: z.string().nullable().optional(),
  align: z.enum(["left", "center"]),
});

const richTextWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.rich-text-widget"),
  body: blocksBodySchema,
  width: z.enum(["narrow", "default", "full"]),
});

const calloutWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.callout-widget"),
  title: z.string(),
  body: blocksBodySchema,
  variant: z.enum(["info", "success", "warning", "error"]),
  icon: z.string().nullable().optional(),
  primaryLink: cmsLinkSchema.nullable().optional(),
  secondaryLink: cmsLinkSchema.nullable().optional(),
  feedbackLink: cmsLinkSchema.nullable().optional(),
});

export const cmsModalDisplaySchema = z.object({
  desktopSize: z.enum(["sm", "md", "lg", "fullscreen"]).default("md"),
  mobileSize: z.enum(["sm", "md", "lg", "fullscreen"]).default("fullscreen"),
  desktopAnimation: z
    .enum([
      "none",
      "fade",
      "slide-up",
      "slide-down",
      "slide-left",
      "slide-right",
    ])
    .default("fade"),
  mobileAnimation: z
    .enum([
      "none",
      "fade",
      "slide-up",
      "slide-down",
      "slide-left",
      "slide-right",
    ])
    .default("slide-up"),
});
export const feedbackWidgetSchema = z.object({
  id: z.number(),
  __component: z.literal("widgets.feedback-widget"),
  translations: translationMessagesSchema(
    widgetTranslationKeys["widgets.feedback-widget"]!
  ),
});

const functionalWidgetSchema = z.discriminatedUnion("__component", [
  z.object({
    id: z.number(),
    __component: z.literal("widgets.home-widget"),
    translations: translationMessagesSchema(
      widgetTranslationKeys["widgets.home-widget"]!
    ),
  }),
  z.object({
    id: z.number(),
    __component: z.literal("widgets.login-widget"),
    translations: translationMessagesSchema(
      widgetTranslationKeys["widgets.login-widget"]!
    ),
  }),
  z.object({
    id: z.number(),
    __component: z.literal("widgets.people-hero-widget"),
    translations: translationMessagesSchema(
      widgetTranslationKeys["widgets.people-hero-widget"]!
    ),
  }),
  z.object({
    id: z.number(),
    __component: z.literal("widgets.people-grid-widget"),
    translations: translationMessagesSchema(
      widgetTranslationKeys["widgets.people-grid-widget"]!
    ),
  }),
  z.object({
    id: z.number(),
    __component: z.literal("widgets.pitanyachka-widget"),
    translations: translationMessagesSchema(
      widgetTranslationKeys["widgets.pitanyachka-widget"]!
    ),
  }),
  z.object({
    id: z.number(),
    __component: z.literal("widgets.profile-widget"),
    translations: translationMessagesSchema(
      widgetTranslationKeys["widgets.profile-widget"]!
    ),
  }),
  z.object({
    id: z.number(),
    __component: z.literal("widgets.sets-list-widget"),
    instanceKey: z.string().default("sets-list"),
    panels: z.tuple([z.literal("filters")]).default(["filters"]),
    filterDisplay: cmsModalDisplaySchema.nullish(),
    translations: translationMessagesSchema(
      widgetTranslationKeys["widgets.sets-list-widget"]!.filter(
        key =>
          !key.startsWith("filters.") ||
          ["filters.title", "filters.clear"].includes(key)
      )
    ),
  }),
  z.object({
    id: z.number(),
    __component: z.literal("widgets.create-set-widget"),
    translations: translationMessagesSchema(
      widgetTranslationKeys["widgets.create-set-widget"]!
    ),
  }),
  z.object({
    id: z.number(),
    __component: z.literal("widgets.set-edit-form-widget"),
    translations: translationMessagesSchema(
      widgetTranslationKeys["widgets.set-edit-form-widget"]!
    ),
  }),
  z.object({
    id: z.number(),
    __component: z.literal("widgets.learn-widget"),
    translations: translationMessagesSchema(
      widgetTranslationKeys["widgets.learn-widget"]!
    ),
  }),
  z.object({
    id: z.number(),
    __component: z.literal("widgets.match-widget"),
    translations: translationMessagesSchema(
      widgetTranslationKeys["widgets.match-widget"]!
    ),
  }),
]);

export const cmsBlockSchema = z.union([
  heroWidgetSchema,
  featureGridWidgetSchema,
  spotlightWidgetSchema,
  sliderWidgetSchema,
  reviewsWidgetSchema,
  newsWidgetSchema,
  newsDetailWidgetSchema,
  studyRhythmWidgetSchema,
  headingWidgetSchema,
  richTextWidgetSchema,
  calloutWidgetSchema,
  functionalWidgetSchema,
]);

export const cmsNewsSlugsResponseSchema = z.array(z.string().min(1));

export const cmsBootstrapRequestSchema = z.object({
  locale: cmsLocaleSchema.optional(),
});

export const cmsBootstrapResponseSchema = z.object({
  locale: cmsLocaleSchema,
  locales: z.array(cmsLocaleSettingSchema),
  translations: globalTranslationsSchema,
  routes: z.array(
    z.object({
      routeName: z.string(),
      path: z.string(),
      access: z.enum(["public", "authenticated", "guestOnly"]),
      noIndex: z.boolean(),
    })
  ),
  global: z.object({
    siteName: z.string(),
    defaultSeo: cmsSeoSchema,
    logo: cmsMediaSchema.optional(),
    favicon: cmsMediaSchema.optional(),
    sidebarLinks: z.array(cmsLinkSchema),
    footerLinks: z.array(cmsLinkSchema),
    socialLinks: z.array(cmsLinkSchema),
    footerTagline: z.string().nullable().optional(),
  }),
});

export const cmsPageResolveRequestSchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
  path: z.string().startsWith("/"),
  locale: cmsLocaleSchema.optional(),
  status: z.enum(["published", "draft"]).default("published"),
});

export const cmsPageResolveResponseSchema = z.object({
  page: z.object({
    routeName: z.string(),
    title: z.string(),
    layout: z.enum(["default", "landing", "cabinet", "empty"]),
    access: z.enum(["public", "authenticated", "guestOnly"]),
    redirectTo: z.string().nullable(),
    showBreadcrumbs: z.boolean(),
    seo: cmsSeoSchema,
    breadcrumbs: z.array(z.object({ title: z.string(), path: z.string() })),
    blocks: z.array(cmsBlockSchema),
    alternates: z.partialRecord(cmsLocaleSchema, z.string()),
  }),
  params: z.record(z.string(), z.string()),
});

export const cmsRedirectsResponseSchema = z.array(
  z.object({
    from: z.string(),
    to: z.string(),
    statusCode: z.union([z.literal(301), z.literal(302)]),
  })
);

export type TCmsLocale = z.infer<typeof cmsLocaleSchema>;
export type TCmsLocaleSetting = z.infer<typeof cmsLocaleSettingSchema>;
export type TCmsBootstrapResponse = z.infer<typeof cmsBootstrapResponseSchema>;
export type TCmsPageResolveResponse = z.infer<
  typeof cmsPageResolveResponseSchema
>;
export type TCmsRedirectsResponse = z.infer<typeof cmsRedirectsResponseSchema>;

export const cmsModalRequestSchema = z.object({
  key: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  locale: cmsLocaleSchema,
  path: z.string().startsWith("/"),
  status: z.enum(["published", "draft"]).default("published"),
});
export const cmsModalResponseSchema = z.object({
  key: z.string(),
  title: z.string(),
  updatedAt: z.string(),
  display: cmsModalDisplaySchema,
  blocks: z.array(
    z.union([
      headingWidgetSchema,
      richTextWidgetSchema,
      calloutWidgetSchema,
      feedbackWidgetSchema,
    ])
  ),
});
export const cmsModalCandidatesSchema = z.array(
  z.object({
    key: z.string(),
    audience: z.enum(["all", "guest", "authenticated"]),
    delaySeconds: z.number(),
    autoShowPriority: z.number(),
    frequency: z.enum(["page", "session", "device"]),
    campaignVersion: z.number(),
  })
);
export const cmsPanelResponseSchema = z.object({
  translations: z.record(z.string(), z.string()),
});
export const feedbackRequestSchema = z.object({
  submissionId: z.uuid(),
  name: z.string().trim().max(100).default(""),
  email: z.email().max(254),
  message: z.string().trim().min(1).max(5000),
  locale: z.string().min(2).max(10),
  sourcePath: z.string().startsWith("/").max(512),
});
export const feedbackResponseSchema = z.object({ accepted: z.literal(true) });

export const cmsModalCandidatesRequestSchema = cmsModalRequestSchema
  .omit({ key: true })
  .extend({ routeName: z.string().min(1).max(100) });
export const cmsPanelRequestSchema = cmsModalCandidatesRequestSchema.extend({
  instanceKey: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
});
