import { useColorMode, useMediaQuery, usePreferredDark, useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import { type Ref, computed, watch } from 'vue';
import { useITStorage } from '@/composable/queryParams';
import { resolveTheme, themes } from '@/themes';

export const useStyleStore = defineStore('style', {
  state: () => {
    // Same storage key + values ('auto' | 'light' | 'dark') as VueUse useDark,
    // which the pre-paint script in index.html reads before Vue mounts.
    const themeMode = useColorMode({ emitAuto: true });
    const prefersDark = usePreferredDark();
    const isDarkTheme = computed(() => (themeMode.value === 'auto' ? prefersDark.value : themeMode.value === 'dark'));
    const toggleDark = () => {
      themeMode.value = isDarkTheme.value ? 'light' : 'dark';
    };
    const isSmallScreen = useMediaQuery('(max-width: 700px)');
    const originalMenu = useITStorage('isMenuCollapsed', isSmallScreen.value) as Ref<boolean>;

    const preference = useStorage('it-tools-theme', 'original');
    const themeId = computed({
      get: () => resolveTheme(preference.value),
      set: (value: string) => {
        preference.value = resolveTheme(value);
      },
    });
    const mode = computed<'light' | 'dark'>(() => (isDarkTheme.value ? 'dark' : 'light'));
    const compact = computed(() => themes[themeId.value].compact);
    // The compact header starts with the directory closed. Preserve the
    // original sidebar preference independently when switching designs.
    const compactMenu = ref(true);
    const menu = computed(() => (compact.value ? compactMenu : originalMenu));
    const isMenuCollapsed = computed({
      get: () => menu.value.value,
      set: (value: boolean) => {
        menu.value.value = value;
      },
    });
    watch(isSmallScreen, (small) => {
      originalMenu.value = small;
      compactMenu.value = true;
    });
    const overrides = computed(() => themes[themeId.value].overrides[mode.value]);

    return {
      themeId,
      mode,
      compact,
      overrides,
      themeMode,
      isDarkTheme,
      toggleDark,
      isMenuCollapsed,
      isSmallScreen,
    };
  },
});
