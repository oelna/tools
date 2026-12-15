<script setup lang="ts">
import { useI18n } from 'vue-i18n';
const { t } = useI18n();
import { prettifyCssJs } from './css-js-prettify-minify.service';
import TextareaCopyable from '@/components/TextareaCopyable.vue';
import { useStyleStore } from '@/stores/style.store';
import { withDefaultOnError } from '@/utils/defaults';

const styleStore = useStyleStore();

const languages = [
	{ label: t('tools.css-js-prettify-minify.texts.label-javascript'), value: 'javascript' },
	{ label: t('tools.css-js-prettify-minify.texts.label-css'), value: 'css' },
] as { label: string; value: string }[];

const selectedLanguage = ref('javascript');
const indentSize = ref('2');
const useTabs = ref(false);

const prettifyInput = ref('');
const minifyInput = ref('');

const prettifyOutput = computed(() =>
	withDefaultOnError(() => {
		if (!prettifyInput.value) {
			return '';
		}
		return prettifyCssJs(prettifyInput.value, selectedLanguage.value, indentSize.value, useTabs.value);
	}, ''),
);

function minifyCss(input: string): string {
	return input
		.replace(/\/\*[\s\S]*?\*\//g, '')
		.replace(/\s+/g, ' ')
		.replace(/ ?([{}:;,>~+]) ?/g, '$1')
		.replaceAll(';}', '}')
		.trim();
}

function minifyJs(input: string): string {
	return input
		.replace(/\/\*[\s\S]*?\*\//g, '')
		.replace(/\/\/[^\n]*/g, '')
		.replace(/\s+/g, ' ')
		.replace(/ ?([{}();,=:+\-*/<>!&|?]) ?/g, '$1')
		.trim();
}

const minifyOutput = computed(() =>
	withDefaultOnError(() => {
		if (!minifyInput.value) {
			return '';
		}
		return selectedLanguage.value === 'css' ? minifyCss(minifyInput.value) : minifyJs(minifyInput.value);
	}, ''),
);
</script>

<template>
	<div style="flex: 0 0 100%">
		<div style="max-width: 600px" :class="{ 'flex-col': styleStore.isSmallScreen }" mx-auto mb-5 flex gap-2>
			<c-select
				v-model:value="selectedLanguage"
				:label="t('tools.css-js-prettify-minify.texts.label-language')"
				style="flex: 1"
				:options="languages"
			/>
			<c-input-text
				v-if="!useTabs"
				v-model:value="indentSize"
				:label="t('tools.css-js-prettify-minify.texts.label-indent-size')"
				:placeholder="t('tools.css-js-prettify-minify.texts.placeholder-2')"
				style="flex: 1"
			/>
			<n-checkbox v-model:checked="useTabs" style="align-self: center">
				{{ t('tools.css-js-prettify-minify.texts.label-use-tabs') }}
			</n-checkbox>
		</div>
	</div>

	<c-card :title="t('tools.css-js-prettify-minify.texts.title-prettify')">
		<n-form-item :label="t('tools.css-js-prettify-minify.texts.label-your-code')">
			<c-input-text
				v-model:value="prettifyInput"
				test-id="css-js-prettify-input"
				:placeholder="t('tools.css-js-prettify-minify.texts.placeholder-paste-your-code-to-prettify')"
				rows="10"
				multiline
				monospace
				raw-text
			/>
		</n-form-item>
		<n-form-item :label="t('tools.css-js-prettify-minify.texts.label-prettified-code')">
			<TextareaCopyable data-test-id="css-js-prettified-output" :value="prettifyOutput" :language="selectedLanguage" />
		</n-form-item>
	</c-card>

	<c-card :title="t('tools.css-js-prettify-minify.texts.title-minify')" mt-5>
		<n-form-item :label="t('tools.css-js-prettify-minify.texts.label-your-code')">
			<c-input-text
				v-model:value="minifyInput"
				:placeholder="t('tools.css-js-prettify-minify.texts.placeholder-paste-your-code-to-minify')"
				rows="10"
				multiline
				monospace
				raw-text
			/>
		</n-form-item>
		<n-form-item :label="t('tools.css-js-prettify-minify.texts.label-minified-code')">
			<TextareaCopyable :value="minifyOutput" :language="selectedLanguage" />
		</n-form-item>
	</c-card>
</template>
