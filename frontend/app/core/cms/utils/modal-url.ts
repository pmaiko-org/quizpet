export const MAX_MODAL_COUNT = 5;
export const isModalKey = (key: string) =>
  /^(cms:[a-z0-9]+(?:-[a-z0-9]+)*|widget:[a-z0-9]+(?:-[a-z0-9]+)*:[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(
    key,
  );
export const parseModalKeys = (value: unknown): string[] =>
  [
    ...new Set(
      (Array.isArray(value) ? value : [value]).filter(
        (key): key is string => typeof key === "string" && isModalKey(key),
      ),
    ),
  ].slice(0, MAX_MODAL_COUNT);
export const moveModalToTop = (keys: string[], key: string) => {
  if (
    !isModalKey(key) ||
    (!keys.includes(key) && keys.length >= MAX_MODAL_COUNT)
  )
    return keys;
  return [...keys.filter(item => item !== key), key];
};
