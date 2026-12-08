import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const { default: manifest } = await import(
  pathToFileURL(
    resolve(root, ".output/server/chunks/build/client.precomputed.mjs"),
  )
);
const entry = manifest.dependencies[manifest.entrypoints[0]];
const initial = new Set(Object.values(entry.preload).map(item => item.file));
const names = [
  "FeedbackWidget",
  "ModalBlocks",
  "TheModalHost.client",
  "SetsFiltersPanel",
];
for (const name of names) {
  const dependency = Object.entries(manifest.dependencies).find(([key]) =>
    key.endsWith(`/${name}.vue`),
  );
  assert.ok(dependency, `Missing lazy chunk for ${name}`);
  const chunk = manifest.modules[dependency[0]];
  assert.ok(chunk?.file, `Missing output file for ${name}`);
  assert.ok(
    !initial.has(chunk.file),
    `${name} is included in the entry dependency graph`,
  );
  assert.ok(
    Object.values(dependency[1].preload).every(
      resource => resource.prefetch === false,
    ),
    `${name} or its static dependencies can be prefetched before opening`,
  );
  const chunks = [chunk];
  console.log(
    `${name}: lazy entry, ${chunks.map(item => item.file).join(", ")}`,
  );
}
const serverRoot = resolve(root, ".output/server/chunks/build");
for (const file of await readdir(serverRoot)) {
  if (!file.endsWith(".mjs")) continue;
  if (file.startsWith("client.")) continue;
  const source = await readFile(resolve(serverRoot, file), "utf8");
  assert.ok(
    !source.includes("the-modal-layer__panel"),
    `Modal markup leaked into server chunk ${file}`,
  );
  assert.ok(
    !file.startsWith("FeedbackWidget-"),
    "Feedback component leaked into server build",
  );
}
console.log("Modal entry graph and server isolation checks passed.");
