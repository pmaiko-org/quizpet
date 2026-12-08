import { nextTick } from "vue";

import type { IModalService, TModalCandidate } from "../modal-types";

interface IModalAutoShowOptions {
  service: IModalService;
  parameters: () => { locale: string; path: string };
  routeName: () => string;
  isLoggedIn: () => boolean;
}
export const createModalAutoShow = ({
  service,
  parameters,
  routeName,
  isLoggedIn,
}: IModalAutoShowOptions) => {
  const memoryShown = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let request: AbortController | undefined;
  const stop = () => {
    clearTimeout(timer);
    request?.abort();
  };
  const storageOf = (candidate: TModalCandidate) =>
    candidate.frequency === "device" ? localStorage : sessionStorage;
  const seenKey = (candidate: TModalCandidate) =>
    `cms:modal:${candidate.key}:${candidate.campaignVersion}`;
  const hasSeen = (candidate: TModalCandidate) => {
    if (candidate.frequency === "page") return false;
    try {
      return (
        memoryShown.has(seenKey(candidate)) ||
        storageOf(candidate).getItem(seenKey(candidate)) === "1"
      );
    } catch {
      return memoryShown.has(seenKey(candidate));
    }
  };
  const schedule = async () => {
    stop();
    const context = parameters();
    const currentRouteName = routeName();
    if (!context.locale || !currentRouteName) return;

    const controller = new AbortController();
    request = controller;
    try {
      const candidates = await $fetch<TModalCandidate[]>(
        "/api/cms/modals/candidates",
        {
          query: { ...context, routeName: currentRouteName },
          signal: controller.signal,
        },
      );
      const candidate = candidates
        .filter(
          item =>
            (item.audience === "all" ||
              (item.audience === "authenticated") === isLoggedIn()) &&
              !hasSeen(item),
        )
        .sort(
          (a, b) =>
            b.autoShowPriority - a.autoShowPriority ||
            a.key.localeCompare(b.key),
        )[0];
      if (!candidate || controller.signal.aborted) return;
      timer = setTimeout(async () => {
        if (service.entries.value.length || controller.signal.aborted) return;
        await service.open(`cms:${candidate.key}`, undefined, true);
        await nextTick();
        const entry = service.entries.value.find(
          item => item.key === `cms:${candidate.key}`,
        );
        if (!entry) return;
        entry.shown = () => {
          if (candidate.frequency === "page") return;
          const key = seenKey(candidate);
          memoryShown.add(key);
          try {
            storageOf(candidate).setItem(key, "1");
          } catch {
            return;
          }
        };
        if (entry.displayed) service.ready(entry);
      }, candidate.delaySeconds * 1000);
    } catch {
      return;
    }
  };
  return { schedule, stop };
};
