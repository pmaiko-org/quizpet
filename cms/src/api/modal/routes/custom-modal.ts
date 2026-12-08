export default {
  routes: [
    {
      method: "GET",
      path: "/modals/content",
      handler: "modal.content",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/modals/candidates",
      handler: "modal.candidates",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/modals/panel",
      handler: "modal.panel",
      config: { auth: false },
    },
  ],
};
