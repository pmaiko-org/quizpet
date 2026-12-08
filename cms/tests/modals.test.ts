import assert from "node:assert/strict";
import test from "node:test";
import {
  cmsModalDisplaySchema,
  cmsModalResponseSchema,
  feedbackRequestSchema,
} from "../src/contracts/cms";

test("feedback validates anonymous input and trims editable fields", () => {
  const input = {
    submissionId: "804500cd-13a0-4ccb-8dc8-83cc1e2af060",
    email: "test@example.com",
    message: "  Hello  ",
    locale: "en",
    sourcePath: "/",
  };
  assert.equal(feedbackRequestSchema.parse(input).message, "Hello");
  assert.equal(feedbackRequestSchema.parse(input).name, "");
  for (const change of [
    { email: "invalid" },
    { message: " " },
    { message: "a".repeat(5001) },
    { submissionId: "not-a-uuid" },
    { sourcePath: "https://example.com" },
  ])
    assert.equal(
      feedbackRequestSchema.safeParse({ ...input, ...change }).success,
      false
    );
});
test("modal display defaults are adaptive and reject arbitrary CSS values", () => {
  assert.deepEqual(cmsModalDisplaySchema.parse({}), {
    desktopSize: "md",
    mobileSize: "fullscreen",
    desktopAnimation: "fade",
    mobileAnimation: "slide-up",
  });
  assert.equal(
    cmsModalDisplaySchema.safeParse({
      mobileAnimation: "url(https://example.com)",
    }).success,
    false
  );
});
test("page-only widgets cannot be injected into a modal", () => {
  assert.equal(
    cmsModalResponseSchema.safeParse({
      key: "test",
      title: "Test",
      updatedAt: new Date().toISOString(),
      display: {},
      blocks: [
        { id: 1, __component: "widgets.profile-widget", translations: {} },
      ],
    }).success,
    false
  );
});
