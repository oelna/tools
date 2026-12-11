<script setup lang="ts">
import { computed, ref } from 'vue';
import { prettifyCode, type CodeLanguage, type Indentation } from '@/utils/code-prettifier';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const props = defineProps<{
	language: CodeLanguage;
	inputLabel: string;
	placeholder: string;
	outputLabel: string;
	filename: string;
}>();
const input = ref('');
const indentation = ref<Indentation>('tabs');
const preserveNewlines = ref(true);
const options = [
	{ label: 'Tabs', value: 'tabs' },
	{ label: '2 spaces', value: '2' },
	{ label: '4 spaces', value: '4' },
	{ label: '8 spaces', value: '8' },
];
const result = computed(() => {
	try {
		return { output: prettifyCode(input.value, props.language, indentation.value, preserveNewlines.value), error: '' };
	} catch (error) {
		return { output: '', error: String(error) };
	}
});
</script>

<template>
	<div>
		<n-space align="center" mb-3>
			<c-select v-model:value="indentation" label="Indentation" :options="options" />
			<n-checkbox v-model:checked="preserveNewlines">Preserve existing line breaks</n-checkbox>
		</n-space>
		<c-card mb-3>
			<c-input-text v-model:value="input" :label="inputLabel" :placeholder="placeholder" multiline monospace raw-text rows="12" :paste-html="language === 'html'" />
			<n-space mt-2>
				<c-button :disabled="!input" @click="input = ''">Clear</c-button>
				<c-button :disabled="!result.output || !!result.error" @click="input = result.output">Use formatted output</c-button>
			</n-space>
		</c-card>
		<c-alert v-if="result.error">{{ result.error }}</c-alert>
		<c-card v-else :title="outputLabel">
			<TextareaCopyable :value="result.output" :language="language" :download-file-name="filename" word-wrap />
		</c-card>
		<p>Formatting is local and is not syntax validation. Review the result before replacing source code, especially whitespace-sensitive HTML.</p>
	</div>
</template>
