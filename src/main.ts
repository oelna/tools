import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createHead } from '@vueuse/head';
import { LoadingPlugin } from 'vue-loading-overlay';

import { installAbortSignalPolyfill } from 'abort-signal-polyfill';

import shadow from 'vue-shadow-dom';
import { plausible } from './plugins/plausible.plugin';
import { appBaseUrl } from '@/utils/base-url';
import '@/utils/json5-bigint';
import '@/utils/json5-bignum';

import Vue3Katex from 'vue3-katex';
import 'katex/dist/katex.min.css';

import 'virtual:uno.css';

import { naive } from './plugins/naive.plugin';

import App from './App.vue';
import router from './router';
import { i18nPlugin } from './plugins/i18n.plugin';
import { toolsSettings } from './tools-settings';

import store from './tools/pomodoro-timer/app/store';

// Vite reports every failed dynamic import, including optional sidebar icons.
// Let the importing component handle the rejection. Only a failed route can
// warrant reloading to pick up a newer deployment.
const preloadErrors = new WeakSet<object>();
window.addEventListener('vite:preloadError', (event) => {
  if (event.payload instanceof Error) {
    preloadErrors.add(event.payload);
  }
});

router.onError((error) => {
  console.error('Navigation failed:', error);
  if (!preloadErrors.has(error)) {
    return;
  }

  // A persistent failure (offline, blocked script, etc.) must survive a reload
  // without triggering another one. The entry URL changes with each build.
  const key = `it-tools:preload-retry:${appBaseUrl}`;
  try {
    if (sessionStorage.getItem(key) === import.meta.url) {
      return;
    }
    sessionStorage.setItem(key, import.meta.url);
  } catch {
    // Without a durable guard, a reload could loop.
    return;
  }

  // Let a navigation away finish first if it cancelled the import in Firefox.
  setTimeout(() => window.location.reload(), 100);
});

installAbortSignalPolyfill();

// Not `registerSW()` from virtual:pwa-register. With a relative build base it hands
// workbox-window a relative `./sw.js`, and while the browser resolves that against our
// `<base href>` correctly, workbox-window's own bookkeeping resolves it against
// `location.href` instead (urlsMatch() in workbox-window). On a route one level deeper
// than the app root the two disagree, workbox mistakes its own worker for an external one
// and reloads the page under the user. Every route is a single segment today, so nothing
// is broken right now; registering by absolute URL just takes the trap away.
//
// What that costs us is the update handling `registerType: 'autoUpdate'` would have wired
// up, so it is reimplemented below.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // The worker calls skipWaiting()/clientsClaim() (see vite.config.ts), so a newly deployed
  // one takes over this page while it is still showing the previous build. Reload when that
  // happens -- otherwise the tab keeps running the old bundle until it navigates, and any
  // lazily imported chunk it reaches for has already been swept from the cache. A first
  // install claims the page too, and must not reload: only a *replacement* means the page
  // and its worker have diverged.
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloading) {
      reloading = true;
      window.location.reload();
    }
  });

  const registerServiceWorker = () => {
    navigator.serviceWorker
      .register(`${appBaseUrl}sw.js`, { scope: appBaseUrl })
      .catch((error) => console.error('Service worker registration failed:', error));
  };

  // Registering competes with the page's own loading, so it waits for `load` -- but this
  // module sits behind top-level awaits (the config fetches in tools-settings.ts and
  // tools/index.ts), so `load` has usually fired long before we get here and waiting for
  // it again would mean never registering at all.
  if (document.readyState === 'complete') {
    registerServiceWorker();
  } else {
    window.addEventListener('load', registerServiceWorker, { once: true });
  }
}

const app = createApp(App);

app.config.globalProperties.$itToolsSettings = toolsSettings;

app.use(LoadingPlugin);
app.use(createPinia());
app.use(createHead());
app.use(i18nPlugin);
app.use(router);
app.use(naive);
app.use(plausible);
app.use(shadow);
app.use(store, 'pomodoro-store');
app.use(Vue3Katex);

app.mount('#app');
