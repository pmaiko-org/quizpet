const widget = (loader: Parameters<typeof defineAsyncComponent>[0]) =>
  defineAsyncComponent(loader);
export const modalWidgetRegistry = {
  "widgets.heading-widget": widget(
    () => import("../widgets/HeadingWidget.vue"),
  ),
  "widgets.rich-text-widget": widget(
    () => import("../widgets/RichTextWidget.vue"),
  ),
  "widgets.callout-widget": widget(
    () => import("../widgets/CalloutWidget.vue"),
  ),
  "widgets.feedback-widget": widget(
    () => import("~/features/feedback/widgets/FeedbackWidget.vue"),
  ),
};
