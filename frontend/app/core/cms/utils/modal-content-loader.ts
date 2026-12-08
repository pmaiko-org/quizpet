export interface IModalContentContext {
  key: string;
  locale: string;
  path: string;
  preview: boolean;
}

interface IModalContentResponse<T> {
  content: T;
  status: "draft" | "published";
}

export const createModalContentLoader = <T extends { updatedAt: string }>(
  fetchContent: (
    context: IModalContentContext,
    signal: AbortSignal,
  ) => Promise<IModalContentResponse<T>>,
) => {
  const cache = new Map<string, T>();
  const pending = new Map<
    string,
    {
      promise: Promise<T>;
      controller: AbortController;
    }
  >();
  const load = (context: IModalContentContext, controller: AbortController) => {
    const signature = JSON.stringify(context);
    const existing = pending.get(signature);
    if (existing && !existing.controller.signal.aborted)
      return existing.promise;
    const promise = fetchContent(context, controller.signal)
      .then(({ content, status }) => {
        if (
          controller.signal.aborted ||
          context.preview ||
          status !== "published"
        )
          return content;
        const previous = cache.get(signature);
        const result =
          previous?.updatedAt === content.updatedAt ? previous : content;
        cache.delete(signature);
        cache.set(signature, result);
        if (cache.size > 20) cache.delete(cache.keys().next().value!);
        return result;
      })
      .finally(() => {
        if (pending.get(signature)?.controller === controller)
          pending.delete(signature);
      });
    pending.set(signature, { promise, controller });
    return promise;
  };
  const clear = () => {
    cache.clear();
    for (const request of pending.values()) request.controller.abort();
    pending.clear();
  };
  return { load, clear };
};
