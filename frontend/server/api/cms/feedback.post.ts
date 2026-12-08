export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const body = await readBody(event);
  setHeader(event, "Cache-Control", "no-store");
  return $fetch(`${config.cmsInternalUrl}/feedback/submit`, {
    method: "POST",
    body,
    headers: {
      "x-forwarded-for":
        getRequestHeader(event, "x-real-ip")
        ?? event.node.req.socket.remoteAddress
        ?? "unknown",
    },
  });
});
