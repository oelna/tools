<script setup lang="ts">
import { onErrorCaptured, type Component } from 'vue';
import IconTool from '~icons/tabler/tool';

const props = defineProps<{ icon: Component }>();
const failed = ref(false);

watch(
  () => props.icon,
  () => {
    failed.value = false;
  },
);

onErrorCaptured((error) => {
  console.warn('Unable to load tool icon:', error);
  failed.value = true;
  return false;
});
</script>

<template>
  <IconTool v-if="failed" class="tool-icon-fallback" />
  <component v-else :is="icon" />
</template>
