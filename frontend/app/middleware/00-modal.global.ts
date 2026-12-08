export default defineNuxtRouteMiddleware((to, from) => {
  if (
    import.meta.client &&
      useNuxtApp().$cmsModals?.canNavigate(to, from) === false
  )
    return abortNavigation();
});
