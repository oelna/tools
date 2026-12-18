<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { checkContrast, normalizeHex } from './color-contrast-checker.models';
import { useQueryParam } from '@/composable/queryParams';

const { t } = useI18n();
const tool = 'color-contrast-checker';
const foreground = useQueryParam({ tool, name: 'fg', defaultValue: '#000' });
const background = useQueryParam({ tool, name: 'bg', defaultValue: '#fff' });

const colors = reactive([
  { label: 'label-forecolor', value: foreground },
  { label: 'label-backcolor', value: background },
]);
const sizes = ['normal', 'large'] as const;
const levels = ['AA', 'AAA'] as const;

const result = computed(() => {
  const fg = normalizeHex(foreground.value);
  const bg = normalizeHex(background.value);
  return fg && bg ? { fg, bg, ...checkContrast(fg, bg) } : undefined;
});

function swapColors() {
  [foreground.value, background.value] = [background.value, foreground.value];
}
</script>

<template>
  <div max-w-600px flex flex-col gap-3>
    <div v-for="color in colors" :key="color.label">
      <label :for="color.label">{{ t(`tools.color-contrast-checker.texts.${color.label}`) }}</label>
      <div flex gap-2 mt-1>
        <n-color-picker
          :value="normalizeHex(color.value) ?? '#000'"
          :modes="['hex']"
          :show-alpha="false"
          @update:value="color.value = $event ?? ''"
        />
        <n-input
          v-model:value="color.value"
          :input-props="{ id: color.label, spellcheck: false }"
          :status="normalizeHex(color.value) ? undefined : 'error'"
        />
      </div>
    </div>
    <c-button @click="swapColors">
      {{ t('tools.color-contrast-checker.texts.swap') }}
    </c-button>

    <c-alert v-if="!result" role="alert">
      {{ t('tools.color-contrast-checker.texts.invalid-color') }}
    </c-alert>
    <template v-else>
      <div rounded p-5 :style="{ color: result.fg, backgroundColor: result.bg }">
        <div style="font-size: 24px">{{ t('tools.color-contrast-checker.texts.title-large-text') }}</div>
        <div style="font-size: 16px">{{ t('tools.color-contrast-checker.texts.title-normal-text') }}</div>
      </div>

      <c-card :title="t('tools.color-contrast-checker.texts.title-wcag-2-1')">
        <div aria-live="polite">
          <input-copyable
            readonly
            :label="t('tools.color-contrast-checker.texts.label-wcag-constrast')"
            :value="String(result.ratio)"
          />
          <table w-full mt-3>
            <thead>
              <tr>
                <th scope="col" text-left>{{ result.ratio.toFixed(2) }}:1</th>
                <th v-for="level in levels" :key="level" scope="col">{{ level }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="size in sizes" :key="size">
                <th scope="row" text-left>{{ t(`tools.color-contrast-checker.texts.title-${size}-text`) }}</th>
                <td v-for="level in levels" :key="level" text-center py-1>
                  <n-tag :bordered="false" :type="result[size][level] ? 'success' : 'error'">
                    {{ t(`tools.color-contrast-checker.texts.${result[size][level] ? 'pass' : 'fail'}`) }}
                  </n-tag>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          {{
            t(
              'tools.color-contrast-checker.texts.tag-text-that-is-14pt-18-67px-and-bold-or-any-text-bigger-than-18pt-24px-is-defined-as-large-scale-text',
            )
          }}
        </p>
      </c-card>
      <c-card :title="t('tools.color-contrast-checker.texts.title-apca')">
        <input-copyable
          readonly
          :label="t('tools.color-contrast-checker.texts.label-apca-constrast')"
          :value="String(result.apca)"
        />
      </c-card>
    </template>
  </div>
</template>
