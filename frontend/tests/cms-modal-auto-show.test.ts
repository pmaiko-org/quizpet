import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { nextTick, shallowReactive, shallowRef } from "vue";
import type {
  IModalEntry,
  IModalService,
  TModalCandidate,
} from "../app/core/cms/modal-types";
import { createModalAutoShow } from "../app/core/cms/utils/modal-auto-show";

const fixture = (
  context: TestContext,
  { locale = "en", routeName = "index" } = {},
) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  let candidates: TModalCandidate[] = [
    {
      key: "feedback",
      audience: "all",
      delaySeconds: 1,
      autoShowPriority: 0,
      frequency: "session",
      campaignVersion: 1,
    },
  ];
  const entries = shallowRef<IModalEntry[]>([]);
  const opened: string[] = [];
  const service: IModalService = {
    entries,
    canNavigate: () => true,
    async open(key) {
      opened.push(key);
      entries.value.push(
        shallowReactive({
          key,
          instance: opened.length,
          open: true,
          pending: false,
          error: false,
          title: key,
          display: {},
          props: {},
        }),
      );
    },
    async close() {
      entries.value = [];
    },
    register: () => () => {},
    retry: async () => {},
    afterLeave: () => {},
    ready(entry) {
      entry.displayed = true;
      entry.shown?.();
      entry.shown = undefined;
    },
  };
  const original = new Map(
    ["$fetch", "localStorage", "sessionStorage"].map(key => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ]),
  );
  const blockedStorage = {
    getItem: () => {
      throw new Error("Storage blocked");
    },
    setItem: () => {
      throw new Error("Storage blocked");
    },
  };
  Object.defineProperty(globalThis, "$fetch", {
    configurable: true,
    value: async () => candidates,
  });
  for (const key of ["localStorage", "sessionStorage"])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: blockedStorage,
    });
  const auto = createModalAutoShow({
    service,
    parameters: () => ({ locale, path: "/" }),
    routeName: () => routeName,
    isLoggedIn: () => true,
  });
  context.after(() => {
    auto.stop();
    for (const [key, descriptor] of original) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  });
  const tick = async (milliseconds = 1000) => {
    context.mock.timers.tick(milliseconds);
    await nextTick();
    await nextTick();
  };
  return {
    auto,
    service,
    opened,
    tick,
    setCandidates: (value: TModalCandidate[]) => {
      candidates = value;
    },
  };
};

test("automatic opening skips an incomplete CMS page context", async (context) => {
  for (const options of [{ locale: "" }, { routeName: "" }]) {
    await context.test(JSON.stringify(options), async (subtest) => {
      const { auto, opened, tick } = fixture(subtest, options);
      await auto.schedule();
      await tick();
      assert.deepEqual(opened, []);
    });
  }
});

test("automatic opening waits for its delay and records a view only when content resolves", async (context) => {
  const { auto, service, opened, tick } = fixture(context);
  await auto.schedule();
  await tick(999);
  assert.deepEqual(opened, []);
  await tick(1);
  assert.deepEqual(opened, ["cms:feedback"]);
  service.ready(service.entries.value[0]!);
  await service.close("cms:feedback");
  await auto.schedule();
  await tick();
  assert.equal(opened.length, 1);
});

test("an occupied stack prevents scheduled opening and cancellation stops a pending timer", async (context) => {
  const { auto, service, opened, tick } = fixture(context);
  await auto.schedule();
  await service.open("cms:manual");
  await tick();
  assert.deepEqual(opened, ["cms:manual"]);
  await service.close("cms:manual");
  await auto.schedule();
  auto.stop();
  await tick();
  assert.equal(opened.length, 1);
});

test("audience and priority select one candidate, and a new campaign can be shown again", async (context) => {
  const { auto, service, opened, tick, setCandidates } = fixture(context);
  const candidate: TModalCandidate = {
    key: "announcement",
    audience: "authenticated",
    delaySeconds: 0,
    autoShowPriority: 1,
    frequency: "device",
    campaignVersion: 1,
  };
  setCandidates([
    {
      ...candidate,
      key: "guest-only",
      audience: "guest",
      autoShowPriority: 100,
    },
    candidate,
    { ...candidate, key: "lower", autoShowPriority: 0 },
  ]);
  await auto.schedule();
  await tick(0);
  assert.deepEqual(opened, ["cms:announcement"]);
  service.ready(service.entries.value[0]!);
  await service.close("cms:announcement");
  setCandidates([{ ...candidate, campaignVersion: 2 }]);
  await auto.schedule();
  await tick(0);
  assert.deepEqual(opened, ["cms:announcement", "cms:announcement"]);
});
