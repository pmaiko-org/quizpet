import { z } from "zod";

import translationKeys from "./translation-keys.json";

export const globalTranslationKeys = translationKeys.global;
export const widgetTranslationKeys: Readonly<
  Record<string, readonly string[]>
> = translationKeys.widgets;

export const translationField = (key: string) =>
  key.replace(/\.([A-Za-z0-9])/g, (_, letter: string) => letter.toUpperCase());

export const translationFields = (
  keys: readonly string[],
  messages: Record<string, string>,
) =>
  Object.fromEntries(keys.map((key) => [translationField(key), messages[key]]));

export const translationMessages = (
  keys: readonly string[],
  fields: unknown,
) => {
  const values =
    fields && typeof fields === "object"
      ? (fields as Record<string, unknown>)
      : {};

  return Object.fromEntries(
    keys.map((key) => [key, values[translationField(key)]]),
  );
};

export const translationMessagesSchema = (keys: readonly string[]) =>
  z.strictObject(
    Object.fromEntries(keys.map((key) => [key, z.string().min(1)])),
  );

export const globalTranslationsSchema = translationMessagesSchema(
  Object.entries(globalTranslationKeys).flatMap(([namespace, keys]) =>
    keys.map((key) => `${namespace}.${key}`),
  ),
);

export const globalTranslationMessages = (fields: unknown) => {
  const groups =
    fields && typeof fields === "object"
      ? (fields as Record<string, unknown>)
      : {};

  return globalTranslationsSchema.parse(
    Object.fromEntries(
      Object.entries(globalTranslationKeys).flatMap(([namespace, keys]) =>
        Object.entries(translationMessages(keys, groups[namespace])).map(
          ([key, value]) => [`${namespace}.${key}`, value],
        ),
      ),
    ),
  );
};
