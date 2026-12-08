import type { IModalEntry, IModalPanel } from "../modal-types";

export const useCmsModal = () => {
  const app = useNuxtApp();
  return {
    entries: app.$cmsModals?.entries ?? shallowRef<IModalEntry[]>([]),
    open: (key: string, parent?: string) => app.$cmsModals?.open(key, parent),
    close: (key: string) => app.$cmsModals?.close(key),
    register: (key: string, panel: IModalPanel) =>
      app.$cmsModals?.register(key, panel) ?? (() => {}),
  };
};
