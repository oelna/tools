<script setup lang="ts">
import { computed, ref } from 'vue';
import { validateEmailAddress } from './email-address-validator.service';

const input = ref('');
const addresses = computed(() => input.value.split(/\r?\n/).map(value => value.trim()).filter(Boolean));
const results = computed(() => addresses.value.map(address => ({ address, valid: validateEmailAddress(address) })));
const output = computed(() => results.value.map(({ address, valid }) => address + '\t' + (valid ? 'Valid syntax' : 'Invalid or unsupported syntax')).join('\n'));
</script>

<template>
	<div>
		<c-card mb-3>
			<p>Checks conventional ASCII email syntax only. No DNS or mailbox lookup is performed. Quoted local parts, address literals and internationalized addresses are not supported.</p>
			<c-input-text v-model:value="input" label="Email addresses (one per line)" multiline rows="6" raw-text />
		</c-card>
		<c-card v-if="results.length" title="Results">
			<p>{{ results.filter(result => result.valid).length }} of {{ results.length }} addresses have valid syntax.</p>
			<textarea-copyable :value="output" download-file-name="email-validation.txt" word-wrap />
		</c-card>
	</div>
</template>
