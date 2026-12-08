import type { Component, Ref } from "vue";

import type { components } from "./types/api.generated";

export type TModalContent = components["schemas"]["CmsModalResponse"];
export type TModalDisplay = TModalContent["display"];
export type TModalCandidate =
  components["schemas"]["CmsModalCandidates"][number];
export interface IModalPanel {
  title: () => string;
  display?: () => Partial<TModalDisplay> | null | undefined;
  load: () => Promise<Component>;
  props: () => Record<string, unknown>;
  beforeClose?: () => Promise<void> | void;
}
export interface IModalEntry {
  key: string;
  returnFocus?: {
    isConnected: boolean;
    focus: (options?: { preventScroll?: boolean }) => void;
  };
  displayed?: boolean;
  instance: number;
  parent?: string;
  open: boolean;
  pending: boolean;
  error: boolean;
  title: string;
  display: Partial<TModalDisplay>;
  component?: Component;
  props: Record<string, unknown>;
  controller?: AbortController;
  guard?: () => boolean;
  dirty?: () => boolean;
  deactivate?: () => void;
  beforeClose?: () => Promise<void> | void;
  shown?: () => void;
}
export interface IModalService {
  entries: Ref<IModalEntry[]>;
  canNavigate: (
    to: { path: string; query: Record<string, unknown> },
    from: { path: string },
  ) => boolean;
  open: (key: string, parent?: string, replace?: boolean) => Promise<void>;
  close: (key: string) => Promise<void>;
  register: (key: string, panel: IModalPanel) => () => void;
  retry: (entry: IModalEntry) => Promise<void>;
  afterLeave: (entry: IModalEntry) => void;
  ready: (entry: IModalEntry) => void;
}
export const MODAL_ENTRY_KEY = Symbol("cms-modal-entry");
