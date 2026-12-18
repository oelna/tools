<script setup lang="ts">
import { useThemeVars } from 'naive-ui';
import ToolIcon from './ToolIcon.vue';
import type { Tool } from '@/tools/tools.types';

const props = defineProps<{ tool: Tool }>();
const { tool } = toRefs(props);

const theme = useThemeVars();

// Expanded categories are persisted. Avoid requesting hundreds of icon
// modules on startup or when the user expands the entire directory.
const item = ref<HTMLElement>();
const visible = ref(false);
const { stop } = useIntersectionObserver(item, ([entry]) => {
  if (entry?.isIntersecting) {
    visible.value = true;
    stop();
  }
});
</script>

<template>
  <div ref="item" class="menu-icon-item">
    <n-icon><ToolIcon v-if="visible" :icon="tool.icon" /></n-icon>
    <div v-if="tool.isNew" class="badge" />
  </div>
</template>

<style lang="less" scoped>
.menu-icon-item {
  position: relative;

  .badge {
    position: absolute;
    background-color: v-bind('theme.primaryColor');
    border-radius: 10px;
    line-height: 1;
    top: 3px;
    left: -6px;
    font-size: 10px;

    height: 6px;
    width: 6px;
  }
}
</style>
