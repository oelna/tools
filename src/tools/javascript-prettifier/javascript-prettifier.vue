<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import CodePrettifier from '@/components/CodePrettifier.vue';

const { t } = useI18n();
</script>

<template>
	<CodePrettifier
		language="javascript"
		:input-label="t('tools.javascript-prettifier.texts.label-your-js-to-format-can-paste-from-clipboard')"
		:placeholder="t('tools.javascript-prettifier.texts.placeholder-your-js-content')"
		:output-label="t('tools.javascript-prettifier.texts.label-output-prettified-js')"
		filename="output.js"
	/>
</template>
