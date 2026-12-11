<script setup lang="ts">
import { computed, ref } from 'vue';
import { convertTable, type InputFormat, type OutputFormat } from './data-table-converter.service';

const input = ref('name,city\nAda,London\nGrace,New York');
const from = ref<InputFormat>('csv');
const to = ref<OutputFormat>('html');
const inputFormats = ['csv', 'json', 'xml'].map(value => ({ label: value.toUpperCase(), value }));
const outputFormats = ['html', 'csv', 'tsv'].map(value => ({ label: value.toUpperCase(), value }));

const result = computed(() => {
	try {
		return { output: convertTable(input.value, from.value, to.value), error: '' };
	} catch (error) {
		return { output: '', error: String(error) };
	}
});
</script>

<template>
	<div>
		<n-space mb-3>
			<c-select v-model:value="from" label="Input format" :options="inputFormats" />
			<c-select v-model:value="to" label="Output format" :options="outputFormats" />
		</n-space>
		<c-card mb-3>
			<p>CSV uses a comma and a header row. JSON accepts objects or arrays of objects. XML uses a root with repeated, flat record elements.</p>
			<c-input-text v-model:value="input" label="Input data" multiline rows="10" monospace raw-text />
		</c-card>
		<c-alert v-if="result.error">{{ result.error }}</c-alert>
		<c-card v-else title="Converted data">
			<textarea-copyable :value="result.output" :language="to === 'html' ? 'html' : 'txt'" :download-file-name="'output.' + to" />
		</c-card>
	</div>
</template>
