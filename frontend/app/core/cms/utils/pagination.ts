export const parseCmsPageNumber = (value: unknown): number | null => {
  if (value === undefined) return 1;
  if (typeof value !== "string" && typeof value !== "number") return null;
  if (typeof value === "string" && !/^[1-9]\d*$/.test(value)) return null;
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 && page <= 100000
    ? page
    : null;
};
