<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { inspectXRechnung, type Report } from './xrechnung-validator.service';
import InvoicePreview from './invoice-preview.vue';

const input = ref('');
const report = ref<Report | null>(null);
const uploadError = ref('');
const filename = ref('');
const loading = ref(false);
const showXml = ref(false);
const tab = ref('invoice');
let uploadRevision = 0;
const failures = computed(() => report.value?.checks.filter(check => !check.passed).length ?? 0);
const output = computed(() => report.value ? JSON.stringify({
	scope: 'Partial XRechnung 3.0 preflight; not full XSD or Schematron validation.',
	syntax: report.value.syntax, checks: report.value.checks, error: report.value.error,
}, null, 2) : '');
const invoiceOutput = computed(() => report.value?.invoice ? JSON.stringify(report.value.invoice, null, 2) : '');

watch(input, () => { report.value = null; }, { flush: 'sync' });

function inspect() {
	report.value = inspectXRechnung(input.value);
	tab.value = report.value.invoice ? 'invoice' : 'validation';
	if (!report.value.error) {
		showXml.value = false;
	}
}

function clear() {
	uploadRevision++;
	loading.value = false;
	input.value = '';
	report.value = null;
	filename.value = '';
	uploadError.value = '';
	showXml.value = false;
}

async function upload(event: Event) {
	const target = event.target as HTMLInputElement;
	const file = target.files?.[0];
	if (!file) {
		return;
	}
	target.value = '';
	clear();
	const revision = uploadRevision;
	loading.value = true;
	try {
		if (file.size > 10_000_000) {
			throw new Error('Choose an XML file smaller than 10 MB.');
		}
		const xml = await file.text();
		if (revision !== uploadRevision) {
			return;
		}
		input.value = xml;
		filename.value = file.name;
		inspect();
	} catch (error) {
		if (revision === uploadRevision) {
			uploadError.value = String(error);
		}
	} finally {
		if (revision === uploadRevision) {
			loading.value = false;
		}
	}
}
</script>

<template>
	<div>
		<c-card mb-3>
			<p>Open an XRechnung XML file to view its contents and run a local preflight. No invoice data is uploaded.</p>
			<n-space align="center" mb-2>
				<label for="xrechnung-file">Choose XML file</label>
				<input id="xrechnung-file" type="file" accept=".xml,application/xml,text/xml" :disabled="loading" @change="upload" />
				<c-button @click="showXml = !showXml">{{ showXml ? 'Hide XML' : 'Paste / edit XML' }}</c-button>
				<c-button v-if="input || loading" @click="clear">Clear</c-button>
			</n-space>
			<p v-if="filename" style="overflow-wrap: anywhere;">{{ filename }}</p>
			<p v-if="loading">Reading invoice…</p>
			<c-alert v-if="uploadError">{{ uploadError }}</c-alert>
			<div v-if="showXml">
				<c-input-text v-model:value="input" label="Invoice XML (UTF-8)" multiline monospace raw-text rows="10" mb-3 :disabled="loading" test-id="invoice-xml-input" />
				<c-button :disabled="!input.trim() || loading" @click="inspect">View &amp; check invoice</c-button>
			</div>
		</c-card>

		<c-alert v-if="report?.error">{{ report.error }}</c-alert>
		<template v-else-if="report">
			<n-alert :type="failures ? 'warning' : 'info'" mb-3>
				Preflight: {{ report.checks.length - failures }} of {{ report.checks.length }} selected checks passed. {{ failures ? 'Review the validation tab for missing or unexpected fields.' : 'No issues detected by these limited checks.' }} This is not a full compliance validation.
			</n-alert>
			<n-tabs v-model:value="tab" type="line" animated>
				<n-tab-pane name="invoice" tab="Invoice preview">
					<c-card v-if="report.invoice">
						<InvoicePreview :invoice="report.invoice" :syntax="report.syntax" />
						<details style="margin-top: 1.5rem;">
							<summary>Export extracted invoice data (JSON)</summary>
							<textarea-copyable :value="invoiceOutput" language="json" download-file-name="invoice-data.json" mt-2 />
						</details>
					</c-card>
				</n-tab-pane>
				<n-tab-pane name="validation" :tab="'Validation (' + failures + ' findings)'">
					<c-card>
						<p>{{ report.syntax }} — {{ report.checks.length - failures }} of {{ report.checks.length }} checks passed.</p>
						<div style="overflow-x: auto;">
							<table class="validation-table">
								<thead><tr><th scope="col">Status</th><th scope="col">Business term</th><th scope="col">Value</th></tr></thead>
								<tbody>
									<tr v-for="check in report.checks" :key="check.field">
										<td><n-tag :type="check.passed ? 'success' : 'error'" size="small">{{ check.passed ? 'Pass' : 'Check' }}</n-tag></td>
										<td><strong>{{ check.field }}</strong><div>{{ check.label }}</div></td>
										<td>{{ check.value || '(missing)' }}</td>
									</tr>
								</tbody>
							</table>
						</div>
						<details style="margin-top: 1rem;">
							<summary>Export preflight report (JSON)</summary>
							<textarea-copyable :value="output" language="json" download-file-name="xrechnung-preflight.json" mt-2 />
						</details>
					</c-card>
				</n-tab-pane>
			</n-tabs>
		</template>
		<details style="margin-top: 1rem;">
			<summary>Validation scope and limitations</summary>
			<p>The preflight checks XML syntax, supported invoice namespaces and selected XRechnung 3.0 business terms. It does not execute the official XSD or EN 16931 / KoSIT Schematron rules, check arithmetic, or certify legal compliance. The preview shows selected invoice data, including all top-level positions, not every possible extension or attachment.</p>
			<p>For authoritative validation, use the <a href="https://xeinkauf.de/xrechnung/versionen-und-bundles/" target="_blank" rel="noopener noreferrer">official KoSIT validator configuration and XRechnung bundle</a>.</p>
		</details>
	</div>
</template>

<style scoped>
.validation-table { width: 100%; border-collapse: collapse; font-size: .9em; }
.validation-table th, .validation-table td { padding: .65rem; vertical-align: top; text-align: left; border-bottom: 1px solid #8885; overflow-wrap: anywhere; }
.validation-table th { background: #8881; }
.validation-table td:nth-child(2) { min-width: 11rem; }
</style>
