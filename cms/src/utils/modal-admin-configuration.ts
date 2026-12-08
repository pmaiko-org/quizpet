import type { Core } from "@strapi/strapi";

export const modalAutoShowMetadata = {
  autoShow: {
    label: "Open automatically",
    description:
      "Enable automatic opening. Buttons and direct links work even when this is off.",
  },
  allPages: {
    label: "Show on every page",
    description: "When enabled, the page selection below is ignored.",
  },
  pages: {
    label: "Pages for automatic display",
    description:
      "Select where this modal may open automatically. Used only when Show on every page is off.",
  },
  audience: {
    label: "Automatic display audience",
    description:
      "all: everyone; guest: signed-out visitors; authenticated: signed-in visitors. This controls automatic display, not access permissions.",
  },
  delaySeconds: {
    label: "Delay before opening (seconds)",
    description:
      "Time to wait after the page is ready. 0 opens immediately. Navigation cancels the scheduled opening.",
  },
  autoShowPriority: {
    label: "Automatic display priority",
    description:
      "If several modals qualify, the highest number wins. This does not control stacking or z-index.",
  },
  frequency: {
    label: "How often to show automatically",
    description:
      "page: each page visit; session: once per tab session, including reloads; device: once in this browser until its storage is cleared. Buttons and direct links ignore this limit.",
  },
  campaignVersion: {
    label: "Show-again version",
    description:
      "Increase this number, for example from 1 to 2, to show an updated announcement again in session or device mode. This is not the content version.",
  },
};

export const configureModalAdmin = async (strapi: Core.Strapi) => {
  const service = strapi.plugin("content-manager").service("content-types");
  const schema = strapi.contentTypes["api::modal.modal"];
  const config = await service.findConfiguration(schema);
  const metadatas = { ...config.metadatas };
  for (const [field, edit] of Object.entries(modalAutoShowMetadata))
    metadatas[field] = {
      ...metadatas[field],
      edit: { ...metadatas[field]?.edit, ...edit },
    };
  await service.updateConfiguration(schema, {
    ...config,
    settings: { ...config.settings, mainField: "title" },
    metadatas,
  });
  const components = strapi.plugin("content-manager").service("components");
  const link = strapi.components["shared.link"];
  const linkConfig = await components.findConfiguration(link);
  await components.updateConfiguration(link, {
    ...linkConfig,
    metadatas: {
      ...linkConfig.metadatas,
      modal: {
        ...linkConfig.metadatas.modal,
        edit: {
          ...linkConfig.metadatas.modal?.edit,
          label: "Modal to open",
          description:
            "Choose the modal opened by this button. Its content is loaded only when opened.",
          mainField: "title",
        },
      },
    },
  });
};
