<script setup lang="ts">
import { computed, ref } from 'vue';
import { escapeXml, stripXml, unescapeXml } from './xml-text-utilities.service';

const input = ref('<message>Hello &amp; goodbye</message>');
const operation = ref<'escape' | 'unescape' | 'strip'>('strip');
const options = [
	{ label: 'Escape XML entities', value: 'escape' },
	{ label: 'Unescape XML entities', value: 'unescape' },
	{ label: 'Strip XML tags', value: 'strip' },
];

const result = computed(() => {
	try {
		const actions = { escape: escapeXml, unescape: unescapeXml, strip: stripXml };
		return { output: actions[operation.value](input.value), error: '' };
	} catch (error) {
		return { output: '', error: String(error) };
	}
});
</script>

<template>
	<div>
		<c-select v-model:value="operation" label="Operation" :options="options" mb-3 />
		<c-card mb-3>
			<c-input-text v-model:value="input" label="Input" multiline rows="8" monospace raw-text />
		</c-card>
		<c-alert v-if="result.error">{{ result.error }}</c-alert>
		<c-card v-else title="Result">
			<textarea-copyable :value="result.output" word-wrap />
		</c-card>
	</div>
</template>
