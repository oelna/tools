<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import CodePrettifier from '@/components/CodePrettifier.vue';

const { t } = useI18n();
</script>

<template>
	<CodePrettifier
		language="html"
		:input-label="t('tools.html-prettifier.texts.label-your-html-to-format-can-paste-from-clipboard')"
		:placeholder="t('tools.html-prettifier.texts.placeholder-your-html-content')"
		:output-label="t('tools.html-prettifier.texts.label-output-prettified-html')"
		filename="output.html"
	/>
</template>
