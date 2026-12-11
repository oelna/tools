<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { inspectXRechnung, type Report } from './xrechnung-validator.service';

const input = ref('');
const report = ref<Report | null>(null);
const uploadError = ref('');
const filename = ref('');
const failures = computed(() => report.value?.checks.filter(check => !check.passed).length ?? 0);
const output = computed(() => report.value ? JSON.stringify({
	scope: 'Partial XRechnung 3.0 preflight; not full XSD or Schematron validation.',
	...report.value,
}, null, 2) : '');

watch(input, () => { report.value = null; }, { flush: 'sync' });

async function upload(event: Event) {
	const file = (event.target as HTMLInputElement).files?.[0];
	if (!file) {
		return;
	}
	uploadError.value = '';
	report.value = null;
	try {
		if (file.size > 10_000_000) {
			throw new Error('Choose an XML file smaller than 10 MB.');
		}
		input.value = await file.text();
		filename.value = file.name;
	} catch (error) {
		input.value = '';
		filename.value = '';
		uploadError.value = String(error);
	}
}
</script>

<template>
	<div>
		<n-alert type="warning" title="Preflight only — not a compliance certificate" mb-3>
			Checks XML syntax, supported invoice namespaces and selected XRechnung 3.0 business terms. It does not execute the official XSD or EN 16931 / KoSIT Schematron rules, check arithmetic, or certify legal compliance. A passing result means only that these limited checks passed.
		</n-alert>
		<c-card mb-3>
			<p>Files are processed locally in your browser. Use UTF-8 XML, not an embedded PDF invoice.</p>
			<label for="xrechnung-file">Choose XML file</label>
			<input id="xrechnung-file" type="file" accept=".xml,application/xml,text/xml" @change="upload" />
			<p v-if="filename">{{ filename }}</p>
			<c-alert v-if="uploadError">{{ uploadError }}</c-alert>
			<c-input-text v-model:value="input" label="Invoice XML" multiline monospace raw-text rows="12" mb-3 />
			<c-button :disabled="!input.trim()" @click="report = inspectXRechnung(input)">Check invoice</c-button>
		</c-card>
		<c-alert v-if="report?.error">{{ report.error }}</c-alert>
		<c-card v-else-if="report" title="Preflight results" mb-3>
			<p>{{ report.syntax }} — {{ report.checks.length - failures }} of {{ report.checks.length }} checks passed.</p>
			<n-alert :type="failures ? 'error' : 'info'" mb-3>
				{{ failures ? 'Some selected fields are missing or failed a basic check.' : 'No issues detected by this limited preflight. Full validation is still required.' }}
			</n-alert>
			<div v-for="check in report.checks" :key="check.field" style="border-bottom: 1px solid currentColor; padding: .6rem 0; overflow-wrap: anywhere;">
				<n-tag :type="check.passed ? 'success' : 'error'" size="small">{{ check.passed ? 'Pass' : 'Check' }}</n-tag>
				<strong> {{ check.field }} — {{ check.label }}</strong>
				<div>{{ check.value || '(missing)' }}</div>
			</div>
			<textarea-copyable :value="output" language="json" download-file-name="xrechnung-preflight.json" mt-3 />
		</c-card>
		<p>For authoritative validation, use the <a href="https://xeinkauf.de/xrechnung/versionen-und-bundles/" target="_blank" rel="noopener noreferrer">official KoSIT validator configuration and XRechnung bundle</a>.</p>
	</div>
</template>
