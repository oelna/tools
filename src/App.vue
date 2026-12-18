<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router';
import { NGlobalStyle, NMessageProvider, NNotificationProvider, darkTheme } from 'naive-ui';
import { get } from '@vueuse/core';
import BaseLayout from './layouts/base.layout.vue';
import { layouts } from './layouts';
import { useStyleStore } from './stores/style.store';
import { useAppTheme } from './ui/theme/themes';
import { getITToolsSetting } from './composable/queryParams';

const route = useRoute();
const layout = computed(() => route?.meta?.layout ?? layouts.base);
const styleStore = useStyleStore();

const theme = computed(() => (styleStore.isDarkTheme ? darkTheme : null));
const { locale } = useI18n();

const colorPalette = useAppTheme();

watchEffect(() => {
  const root = document.documentElement;
  const palette = colorPalette.value;
  root.dataset.theme = styleStore.themeId;
  root.style.setProperty('--loading-background-color', palette.loading_background);
  root.style.setProperty('--tool-accent', palette.primary.color);
  root.style.setProperty('--tool-tint', palette.primary.colorFaded);
  root.style.setProperty('--tool-text', palette.text.baseColor);
  root.style.setProperty('--tool-muted', palette.text.mutedColor);
  root.style.setProperty('--tool-surface', palette.card.backgroundColor);
  root.style.setProperty('--tool-border', palette.card.borderColor);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palette.loading_background);
});

locale.value = get(getITToolsSetting('default_locale', locale.value));

syncRef(locale, useStorage('locale', locale));
</script>

<template>
  <n-config-provider :theme="theme" :theme-overrides="styleStore.overrides">
    <NGlobalStyle />
    <NMessageProvider placement="bottom">
      <NNotificationProvider placement="bottom-right">
        <div class="app-root">
          <!-- Wraps the switch: inside it, this is to prevent moving between a plain and a tool route
               tearing down down the sider and remounted its ~460 menu items. -->
          <BaseLayout>
            <component :is="layout">
              <RouterView />
            </component>
          </BaseLayout>
        </div>
      </NNotificationProvider>
    </NMessageProvider>
  </n-config-provider>
</template>

<style>
html {
  height: 100%;
  margin: 0;
  padding: 0;
  backface-visibility: hidden;
  -webkit-font-smoothing: antialiased;
  -webkit-backface-visibility: hidden;
}

body {
  min-height: 100%;
  margin: 0;
  padding: 0;
  /* The document scrolls vertically (see MenuLayout.vue); never horizontally */
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
}

* {
  box-sizing: border-box;
}

/* No transform/contain here: they would make .app-root the containing block
   for position:fixed descendants (the mobile menu), and the old inner-scroll
   perf rationale no longer applies now that the document is the scroller. */
.app-root {
  -webkit-overflow-scrolling: touch;
}

body .vld-container {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  background-color: var(--loading-background-color);
  text-align: center;
  pointer-events: none;
}

/* Fullscreen fallback: overlay mounted on <body> (first navigation) */
body > .vld-container {
  height: 100vh;
  z-index: 9999;
}

/* Route-change overlay scoped to the page area (see router.ts) */
.page-content > .vld-container {
  height: 100%;
  min-height: 350px;
  z-index: 100;
}

body .vld-container.vl-active {
  pointer-events: auto;
}

body .vld-container .vl-overlay.vl-active {
  margin-top: 15%;
}
</style>
