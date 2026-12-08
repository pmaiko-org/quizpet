import assert from "node:assert/strict";
import test from "node:test";

import { createModalContentLoader } from "../app/core/cms/utils/modal-content-loader";

const published = { key: "feedback", locale: "uk", path: "/", preview: false };
const preview = { ...published, preview: true };

const fixture = () => {
  let requests = 0;
  let status: "draft" | "published" = "published";
  const loader = createModalContentLoader(async () => ({
    content: { updatedAt: "same-version", value: ++requests },
    status,
  }));
  return {
    loader,
    requests: () => requests,
    setStatus: (value: typeof status) => {
      status = value;
    },
    load: (context = published) => loader.load(context, new AbortController()),
  };
};

test("published content is revalidated on every opening and reuses only an unchanged version", async () => {
  const state = fixture();
  const first = await state.load();
  assert.equal(await state.load(), first);
  assert.equal(state.requests(), 2);
});

test("preview content never reuses a published snapshot or a previous draft", async () => {
  const state = fixture();
  const first = await state.load();
  state.setStatus("draft");
  const draft = await state.load(preview);
  const nextDraft = await state.load(preview);
  assert.notEqual(draft, first);
  assert.notEqual(nextDraft, draft);
  state.setStatus("published");
  assert.equal(await state.load(), first);
});

test("the server draft marker bypasses the cache even when client preview state is stale", async () => {
  const state = fixture();
  const first = await state.load();
  state.setStatus("draft");
  const draft = await state.load();
  assert.notEqual(draft, first);
  assert.notEqual(await state.load(), draft);
  state.setStatus("published");
  assert.equal(await state.load(), first);
});

test("locale and preview contexts do not share in-flight requests", async () => {
  const contexts: string[] = [];
  const loader = createModalContentLoader(async (context) => {
    contexts.push(`${context.locale}:${context.preview}`);
    return { content: { updatedAt: "1" }, status: "published" };
  });
  const first = loader.load(published, new AbortController());
  const duplicate = loader.load(published, new AbortController());
  assert.equal(first, duplicate);
  await Promise.all([
    first,
    loader.load(preview, new AbortController()),
    loader.load({ ...published, locale: "en" }, new AbortController()),
  ]);
  assert.deepEqual(contexts, ["uk:false", "uk:true", "en:false"]);
});

test("clearing aborts pending work and prevents an ignored abort from restoring stale cache", async () => {
  let complete!: (value: {
    content: { updatedAt: string };
    status: "published";
  }) => void;
  let requests = 0;
  const loader = createModalContentLoader(() => {
    requests++;
    return new Promise((resolve) => {
      complete = resolve;
    });
  });
  const controller = new AbortController();
  const first = loader.load(published, controller);
  loader.clear();
  assert.equal(controller.signal.aborted, true);
  const oldContent = { updatedAt: "1" };
  complete({ content: oldContent, status: "published" });
  await first;
  const next = loader.load(published, new AbortController());
  const nextContent = { updatedAt: "1" };
  complete({ content: nextContent, status: "published" });
  assert.equal(await next, nextContent);
  assert.equal(requests, 2);
});

test("published snapshots are bounded to twenty entries", async () => {
  const state = fixture();
  const first = await state.load();
  for (let index = 0; index < 20; index++) {
    await state.load({ ...published, key: `modal-${index}` });
  }
  assert.notEqual(await state.load(), first);
});
