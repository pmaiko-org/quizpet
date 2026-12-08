export default {
  routes: [
    {
      method: "POST",
      path: "/feedback/submit",
      handler: "feedback.submit",
      config: { auth: false },
    },
  ],
};
