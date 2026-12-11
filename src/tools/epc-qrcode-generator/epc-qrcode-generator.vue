<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import QRCode from 'qrcode';
import { buildEpcPayload } from './epc-qrcode-generator.service';
import { useDownloadFileFromBase64 } from '@/composable/downloadBase64';

const beneficiary = ref('');
const iban = ref('');
const bic = ref('');
const amount = ref('');
const reference = ref('');
const remittance = ref('');
const version = ref('002');
const size = ref<number | null>(512);
const png = ref('');
const svg = ref('');
const generatedPayload = ref('');
const error = ref('');
const busy = ref(false);
let revision = 0;

const payment = computed(() => ({ beneficiary: beneficiary.value, iban: iban.value, bic: bic.value, amount: amount.value, reference: reference.value, remittance: remittance.value, version: version.value }));

watch([payment, size], () => {
	revision++;
	png.value = '';
	svg.value = '';
	generatedPayload.value = '';
	error.value = '';
}, { flush: 'sync' });

async function generate() {
	const current = ++revision;
	busy.value = true;
	error.value = '';
	png.value = '';
	svg.value = '';
	generatedPayload.value = '';
	try {
		const payload = buildEpcPayload(payment.value);
		const width = size.value ?? 512;
		const options = { errorCorrectionLevel: 'M' as const, margin: 4, width, color: { dark: '#000000ff', light: '#ffffffff' } };
		if (QRCode.create(payload, options).version > 13) {
			throw new Error('QR code exceeds the EPC maximum version 13.');
		}
		const [image, vector] = await Promise.all([
			QRCode.toDataURL(payload, options),
			QRCode.toString(payload, { ...options, type: 'svg' }),
		]);
		if (current === revision) {
			png.value = image;
			svg.value = vector;
			generatedPayload.value = payload;
		}
	} catch (cause) {
		if (current === revision) {
			error.value = String(cause);
		}
	} finally {
		busy.value = false;
	}
}

const { download } = useDownloadFileFromBase64({ source: png, filename: 'girocode.png' });
const byteCount = computed(() => new TextEncoder().encode(generatedPayload.value).length);
</script>

<template>
	<div>
		<c-card mb-3>
			<p>Create an EPC QR code for a SEPA transfer. All processing is local. Verify the payment details before using the code on an invoice; the generator cannot verify account ownership or bank participation.</p>
			<c-input-text v-model:value="beneficiary" label="Beneficiary name" raw-text mb-2 />
			<c-input-text v-model:value="iban" label="IBAN" raw-text mb-2 />
			<c-input-text v-model:value="bic" label="BIC (required for version 001 or non-EEA beneficiary IBANs)" raw-text mb-2 />
			<c-input-text v-model:value="amount" label="Amount in EUR (optional)" placeholder="125.00" raw-text mb-2 />
			<c-input-text v-model:value="remittance" label="Payment description / Verwendungszweck (optional)" raw-text mb-2 />
			<c-input-text v-model:value="reference" label="Structured creditor reference (optional, instead of description)" raw-text mb-2 />
			<c-select v-model:value="version" label="EPC version" :options="[{ label: '002 (recommended)', value: '002' }, { label: '001', value: '001' }]" mb-2 />
			<n-form-item label="PNG width (px)">
				<n-input-number v-model:value="size" :min="128" :max="2048" />
			</n-form-item>
			<c-button :disabled="busy" @click="generate">Generate Girocode</c-button>
		</c-card>
		<c-alert v-if="error">{{ error }}</c-alert>
		<c-card v-if="png" title="Girocode" mb-3>
			<div flex flex-col items-center gap-3>
				<img :src="png" alt="SEPA payment QR code" style="width: 256px; max-width: 100%; height: auto;" />
				<n-space>
					<n-button @click="download">Download PNG</n-button>
					<n-button tag="a" :href="'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)" download="girocode.svg">Download SVG</n-button>
				</n-space>
			</div>
			<p>{{ byteCount }} / 331 UTF-8 bytes. Check these exact payment details before printing.</p>
			<textarea-copyable :value="generatedPayload" download-file-name="girocode.txt" />
		</c-card>
		<p>Based on EPC069-12 v3.1. Uses error correction M and a four-module quiet zone.</p>
	</div>
</template>
