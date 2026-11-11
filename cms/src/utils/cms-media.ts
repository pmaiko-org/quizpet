export const normalizeCmsMedia = (value: unknown) => {
  if (!value || typeof value !== "object") {
    return null;
  }

  const item = value as Record<string, unknown>;
  const url = String(item.url ?? "");
  return {
    url: url.startsWith("/uploads/") ? `/cms${url}` : url,
    alternativeText:
      typeof item.alternativeText === "string" ? item.alternativeText : null,
    width: typeof item.width === "number" ? item.width : null,
    height: typeof item.height === "number" ? item.height : null,
  };
};
