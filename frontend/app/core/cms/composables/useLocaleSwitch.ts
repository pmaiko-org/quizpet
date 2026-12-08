export const useLocaleSwitch = () => {
  const cmsBootstrap = useCmsBootstrap();
  const cmsPage = useCmsPage();

  const options = computed(() =>
    cmsBootstrap.locales.value.map(locale => ({
      code: locale.code,
      name: locale.name,
      isCurrent: locale.code === cmsBootstrap.cmsLocale.value,
      path:
        cmsPage.page.value?.alternates[locale.code] ??
        cmsBootstrap.localizePath("/", locale.code),
    })),
  );

  const route = useRoute();
  const switchLocale = (code: string) => {
    const target = options.value.find(option => option.code === code);
    if (!target || target.isCurrent) return;
    return navigateTo(
      {
        path: target.path,
        query: route.query,
        hash: route.hash,
      },
      { external: true },
    );
  };

  return { options, switchLocale };
};
