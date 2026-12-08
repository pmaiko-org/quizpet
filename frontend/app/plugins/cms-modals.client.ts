import type { Component } from "vue";
import { nextTick } from "vue";

import type {
  IModalEntry,
  IModalPanel,
  IModalService,
  TModalContent,
} from "~/core/cms/modal-types";
import { createModalAutoShow } from "~/core/cms/utils/modal-auto-show";
import { createModalContentLoader } from "~/core/cms/utils/modal-content-loader";
import { moveModalToTop, parseModalKeys } from "~/core/cms/utils/modal-url";

export default defineNuxtPlugin((app) => {
  const router = useRouter();
  const { cmsLocale } = useCmsBootstrap();
  const { page, isPreview } = useCmsPage();
  const auth = useAuthStore();
  const entries = shallowRef<IModalEntry[]>([]);
  const panels = new Map<string, IModalPanel>();
  const openers = new Map<string, HTMLElement>();
  const parents = new Map<string, string>();
  const contentLoader = createModalContentLoader<TModalContent>(
    async (context, signal) => {
      const response = await $fetch.raw<TModalContent>(
        "/api/cms/modals/content",
        {
          query: {
            locale: context.locale,
            path: context.path,
            key: context.key,
          },
          signal,
        },
      );
      if (!response._data) throw new Error("Missing modal content");
      return {
        content: response._data,
        status:
          response.headers.get("X-CMS-Content-Status") === "published"
            ? "published"
            : "draft",
      };
    },
  );
  let instance = 0;
  let disposed = false;
  let ready = false;
  let reconcileVersion = 0;
  let path = router.currentRoute.value.path;
  const parameters = () => ({
    locale: cmsLocale.value,
    path: router.currentRoute.value.path,
  });
  const readKeys = () => parseModalKeys(router.currentRoute.value.query.modal);
  const writeKeys = async (keys: string[], replace = true) => {
    const route = router.currentRoute.value;
    await router[replace ? "replace" : "push"]({
      path: route.path,
      query: { ...route.query, modal: keys.length ? keys : undefined },
      hash: route.hash,
    });
  };
  const loadContent = (key: string, controller: AbortController) =>
    contentLoader.load(
      { ...parameters(), key: key.slice(4), preview: isPreview.value },
      controller,
    );
  const retry = async (entry: IModalEntry) => {
    entry.controller?.abort();
    const controller = new AbortController();
    entry.controller = controller;
    entry.pending = !entry.component;
    entry.error = false;
    try {
      let component: Component;
      let props: Record<string, unknown>;
      if (entry.key.startsWith("cms:")) {
        const [content, module] = await Promise.all([
          loadContent(entry.key, controller),
          import("~/features/cms/modals/ModalBlocks.vue"),
        ]);
        component = module.default;
        props = { blocks: content.blocks };
        entry.title = content.title;
        entry.display = content.display;
      } else {
        const panel = panels.get(entry.key);
        if (!panel) {
          await writeKeys(readKeys().filter(key => key !== entry.key));
          return;
        }
        component = await panel.load();
        props = panel.props();
        entry.title = panel.title();
        entry.display = panel.display?.() ?? {};
        entry.beforeClose = panel.beforeClose;
      }
      if (
        controller.signal.aborted ||
        !entry.open ||
        !entries.value.includes(entry)
      )
        return;
      entry.component = markRaw(component);
      entry.props = props;
    } catch (error) {
      if (controller.signal.aborted) return;
      const status =
        (error as { statusCode?: number; status?: number }).statusCode ??
        (error as { status?: number }).status;
      if (status === 404 || status === 403)
        await writeKeys(readKeys().filter(key => key !== entry.key));
      else if (!entry.component) entry.error = true;
    } finally {
      if (!controller.signal.aborted) entry.pending = false;
    }
  };
  const reconcile = async () => {
    if (!ready || disposed) return;
    const version = ++reconcileVersion;
    await nextTick();
    if (version !== reconcileVersion) return;
    let keys = readKeys();
    const declaredPanels = new Set(
      (page.value?.blocks ?? []).flatMap(block =>
        "instanceKey" in block && "panels" in block
          ? block.panels.map(panel => `widget:${block.instanceKey}:${panel}`)
          : [],
      ),
    );
    const valid = keys.filter(
      key =>
        key.startsWith("cms:") || panels.has(key) || declaredPanels.has(key),
    );
    const raw = router.currentRoute.value.query.modal;
    const rawKeys = Array.isArray(raw) ? raw : raw ? [raw] : [];
    if (JSON.stringify(rawKeys) !== JSON.stringify(valid)) {
      await writeKeys(valid);
      return;
    }
    keys = valid;
    for (const entry of entries.value) {
      if (entry.open && !keys.includes(entry.key)) {
        entry.open = false;
        entry.controller?.abort();
        entry.deactivate?.();
      }
    }
    const active: IModalEntry[] = [];
    for (const key of keys) {
      if (key.startsWith("widget:") && !panels.has(key)) continue;
      const existing = entries.value.find(item => item.key === key);
      if (existing) {
        if (existing.open) active.push(existing);
        continue;
      }
      const entry = shallowReactive<IModalEntry>({
        key,
        returnFocus: openers.get(key),
        instance: ++instance,
        parent: parents.get(key),
        open: true,
        pending: true,
        error: false,
        title: "",
        display: {},
        props: {},
      });
      active.push(entry);
      entries.value = [...entries.value, entry];
      void app.runWithContext(() => retry(entry));
    }
    entries.value = [...active, ...entries.value.filter(item => !item.open)];
  };
  const descendants = (key: string) => {
    const result = new Set([key]);
    for (let index = 0; index < 5; index++)
      for (const entry of entries.value)
        if (entry.parent && result.has(entry.parent)) result.add(entry.key);
    return result;
  };
  const service: IModalService = {
    entries,
    canNavigate: (to, from) => canNavigate(to, from),
    async open(key, parent, replace = false) {
      if (
        !readKeys().includes(key) &&
        document.activeElement instanceof HTMLElement
      )
        openers.set(key, document.activeElement);
      if (parent && parent !== key && !descendants(key).has(parent))
        parents.set(key, parent);
      await writeKeys(moveModalToTop(readKeys(), key), replace);
    },
    async close(key) {
      const remove = descendants(key);
      for (const entry of [...entries.value].reverse())
        if (remove.has(entry.key)) await entry.beforeClose?.();
      await writeKeys(readKeys().filter(item => !remove.has(item)));
    },
    register(key, panel) {
      if (panels.has(key)) {
        console.error(`Duplicate modal panel: ${key}`);
        return () => {};
      }
      panels.set(key, panel);
      if (ready) void app.runWithContext(reconcile);
      return () => {
        if (panels.get(key) === panel) panels.delete(key);
      };
    },
    retry,
    afterLeave(entry) {
      entries.value = entries.value.filter(item => item !== entry);
      parents.delete(entry.key);
      openers.delete(entry.key);
      void app.runWithContext(reconcile);
    },
    ready(entry) {
      entry.displayed = true;
      entry.shown?.();
      entry.shown = undefined;
    },
  };
  const isLocaleNavigation = (toPath: string, fromPath = path) => {
    const paths = Object.values(page.value?.alternates ?? {});
    return paths.includes(toPath) && paths.includes(fromPath);
  };
  const canNavigate: IModalService["canNavigate"] = (to, from) => {
    const next = parseModalKeys(to.query.modal);
    const changingPage =
      to.path !== from.path && !isLocaleNavigation(to.path, from.path);
    for (const entry of [...entries.value].reverse()) {
      if (
        entry.open &&
        (changingPage || !next.includes(entry.key)) &&
        entry.guard &&
        !entry.guard()
      )
        return false;
    }
    return true;
  };
  const autoShow = createModalAutoShow({
    service,
    parameters,
    routeName: () => page.value?.routeName ?? "",
    isLoggedIn: () => auth.isLoggedIn,
  });
  const removeAfter = router.afterEach((to, from, failure) => {
    if (failure || !ready) return;
    if (to.path !== path) {
      autoShow.stop();
      const localized = isLocaleNavigation(to.path, from.path);
      if (!localized) {
        for (const entry of entries.value) {
          entry.controller?.abort();
          entry.deactivate?.();
        }
        entries.value = [];
        parents.clear();
      }
      path = to.path;
      void nextTick().then(() => app.runWithContext(autoShow.schedule));
    }
    void app.runWithContext(reconcile);
  });
  const stopLocale = watch(cmsLocale, () => {
    contentLoader.clear();
    for (const entry of entries.value)
      if (entry.open) void app.runWithContext(() => retry(entry));
  });
  const stopAuth = watch(
    () => auth.isLoggedIn,
    () => {
      if (ready) void app.runWithContext(autoShow.schedule);
    },
  );
  const unload = (event: BeforeUnloadEvent) => {
    if (entries.value.some(entry => entry.open && entry.dirty?.())) {
      event.preventDefault();
      event.returnValue = "";
    }
  };
  const stopUnload = watch(
    () => entries.value.some(entry => entry.open && entry.dirty?.()),
    (dirty) => {
      window[dirty ? "addEventListener" : "removeEventListener"](
        "beforeunload",
        unload,
      );
    },
  );
  onNuxtReady(async () => {
    ready = true;
    await nextTick();
    await reconcile();
    void app.runWithContext(autoShow.schedule);
  });
  app.vueApp.onUnmount(() => {
    disposed = true;
    contentLoader.clear();
    autoShow.stop();
    stopAuth();
    stopUnload();
    stopLocale();
    removeAfter();
    window.removeEventListener("beforeunload", unload);
  });
  return { provide: { cmsModals: service } };
});
