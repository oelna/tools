<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import CodePrettifier from '@/components/CodePrettifier.vue';

const { t } = useI18n();
</script>

<template>
	<CodePrettifier
		language="css"
		:input-label="t('tools.css-prettifier.texts.label-your-css-to-format-can-paste-from-clipboard')"
		:placeholder="t('tools.css-prettifier.texts.placeholder-your-css-content')"
		:output-label="t('tools.css-prettifier.texts.label-output-prettified-css')"
		filename="output.css"
	/>
</template>
