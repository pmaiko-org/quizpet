import {
  cmsBootstrapRequestSchema,
  cmsBootstrapResponseSchema,
  cmsNewsSlugsResponseSchema,
} from "../../../contracts/cms";

export default {
  routes: [
    {
      method: "GET",
      path: "/bootstrap",
      handler: "bootstrap.index",
      request: { query: cmsBootstrapRequestSchema.shape },
      response: cmsBootstrapResponseSchema,
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/news-slugs",
      handler: "bootstrap.newsSlugs",
      request: { query: cmsBootstrapRequestSchema.shape },
      response: cmsNewsSlugsResponseSchema,
      config: { auth: false },
    },
  ],
};
