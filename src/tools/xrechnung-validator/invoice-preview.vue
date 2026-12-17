<script setup lang="ts">
import type { InvoiceView } from './invoice-view.service';

defineProps<{ invoice: InvoiceView; syntax: string }>();
const units: Record<string, string> = { H87: 'pcs', C62: 'unit', EA: 'each', HUR: 'h', DAY: 'days', MON: 'months', KGM: 'kg', MTR: 'm', MTK: 'm²', LTR: 'l' };
function unit(value: string): string {
	return units[value] ?? value;
}
function amount(value: string): string {
	return value === '' ? '—' : value;
}
function documentTitle(code: string, syntax: string): string {
	return ({ '380': 'Invoice', '381': 'Credit note', '384': 'Corrected invoice', '386': 'Prepayment invoice', '389': 'Self-billed invoice' } as Record<string, string>)[code] ?? (syntax === 'UBL CreditNote' ? 'Credit note' : 'Invoice document');
}
</script>

<template>
	<div class="invoice-preview">
		<header class="invoice-header">
			<div>
				<p class="muted">{{ syntax }}<template v-if="invoice.typeCode"> · Type {{ invoice.typeCode }}</template></p>
				<h2>{{ documentTitle(invoice.typeCode, syntax) }} {{ invoice.number || '—' }}</h2>
				<p>Issue date: {{ invoice.issueDate || '—' }}<template v-if="invoice.dueDate"> · Due: {{ invoice.dueDate }}</template></p>
			</div>
			<div class="amount-due">
				<span class="muted">Amount due</span>
				<strong>{{ amount(invoice.amountDue) }} {{ invoice.currency }}</strong>
			</div>
		</header>

		<div class="parties">
			<section v-for="party in [{ label: 'Seller', data: invoice.seller }, { label: 'Buyer', data: invoice.buyer }]" :key="party.label" class="party">
				<h3>{{ party.label }}</h3>
				<strong>{{ party.data.name || '—' }}</strong>
				<div v-for="(line, index) in party.data.address" :key="index">{{ line }}</div>
				<dl v-if="party.data.details.length" class="details">
					<template v-for="(field, index) in party.data.details" :key="index"><dt>{{ field.label }}</dt><dd>{{ field.value }}</dd></template>
				</dl>
			</section>
		</div>

		<dl v-if="invoice.metadata.length" class="details metadata">
			<template v-for="(field, index) in invoice.metadata" :key="index"><dt>{{ field.label }}</dt><dd>{{ field.value }}</dd></template>
		</dl>

		<section>
			<h3>Invoice positions <span class="muted">({{ invoice.lines.length }})</span></h3>
			<p v-if="!invoice.lines.length" class="muted">No invoice positions found.</p>
			<div v-else class="table-scroll">
				<table data-test-id="invoice-positions">
					<thead>
						<tr><th scope="col">No.</th><th scope="col">Description</th><th scope="col" class="numeric">Quantity</th><th scope="col" class="numeric">Unit price (net)</th><th scope="col" class="numeric">VAT</th><th scope="col" class="numeric">Net amount</th></tr>
					</thead>
					<tbody>
						<tr v-for="(line, index) in invoice.lines" :key="index">
							<td>{{ line.id || index + 1 }}</td>
							<td class="description">
								<strong v-if="line.name">{{ line.name }}</strong>
								<div v-if="line.description" class="multiline">{{ line.description }}</div>
								<div v-if="line.identifiers.length" class="muted">Item ID: {{ line.identifiers.join(' / ') }}</div>
								<div v-if="line.note" class="muted multiline">{{ line.note }}</div>
								<div v-for="(adjustment, i) in line.adjustments" :key="i" class="muted">{{ adjustment.label }}: {{ amount(adjustment.value) }} {{ invoice.currency }}</div>
								<span v-if="!line.name && !line.description" class="muted">—</span>
							</td>
							<td class="numeric">{{ amount(line.quantity) }} <abbr v-if="line.unit" :title="line.unit">{{ unit(line.unit) }}</abbr></td>
							<td class="numeric">{{ amount(line.unitPrice) }}<div v-if="line.baseQuantity" class="muted">per {{ line.baseQuantity }} {{ unit(line.baseUnit || line.unit) }}</div></td>
							<td class="numeric">{{ line.vatRate !== '' ? line.vatRate + '%' : '—' }}<div v-if="line.vatCategory" class="muted">{{ line.vatCategory }}</div></td>
							<td class="numeric"><strong>{{ amount(line.net) }}</strong></td>
						</tr>
					</tbody>
				</table>
			</div>
			<p class="muted">Amounts in {{ invoice.currency || 'the declared invoice currency' }}. Values are read from XML, not recalculated; missing values are shown as —.</p>
		</section>

		<div class="summary">
			<section>
				<h3>VAT breakdown</h3>
				<p v-if="!invoice.taxes.length" class="muted">No VAT breakdown found.</p>
				<div v-else class="table-scroll">
					<table>
						<thead><tr><th scope="col">Category / rate</th><th scope="col" class="numeric">Taxable</th><th scope="col" class="numeric">VAT</th></tr></thead>
						<tbody>
							<tr v-for="(tax, index) in invoice.taxes" :key="index">
								<td>{{ tax.category || '—' }}<template v-if="tax.rate !== ''"> · {{ tax.rate }}%</template><div v-if="tax.reason" class="muted">{{ tax.reason }}</div></td>
								<td class="numeric">{{ amount(tax.taxable) }}</td><td class="numeric">{{ amount(tax.tax) }}</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>
			<section>
				<h3>Totals <span class="muted">{{ invoice.currency }}</span></h3>
				<div class="table-scroll">
					<table class="totals">
						<tbody>
							<tr v-for="(field, index) in invoice.totals" :key="index"><th scope="row">{{ field.label }}</th><td class="numeric">{{ field.value }}</td></tr>
							<tr class="payable"><th scope="row">Amount due</th><td class="numeric">{{ amount(invoice.amountDue) }}</td></tr>
						</tbody>
					</table>
				</div>
			</section>
		</div>

		<section v-if="invoice.payments.some(payment => payment.length)">
			<h3>Payment details</h3>
			<dl v-for="(payment, index) in invoice.payments.filter(group => group.length)" :key="index" class="details metadata">
				<template v-for="(field, i) in payment" :key="i"><dt>{{ field.label }}</dt><dd>{{ field.value }}</dd></template>
			</dl>
		</section>
		<section v-if="invoice.notes.length">
			<h3>Notes / payment terms</h3>
			<p v-for="(note, index) in invoice.notes" :key="index" class="multiline">{{ note }}</p>
		</section>
	</div>
</template>

<style scoped>
.invoice-preview { display: grid; gap: 1.5rem; min-width: 0; overflow-wrap: anywhere; }
.invoice-header { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 1rem; border-bottom: 1px solid #8885; padding-bottom: 1rem; }
.invoice-header h2 { font-size: 1.5rem; font-weight: 650; margin: .25rem 0; }
.invoice-preview h3 { font-size: 1rem; font-weight: 650; margin: 0 0 .65rem; }
.invoice-preview p { margin: .35rem 0; }
.muted { opacity: .75; font-size: .85em; }
.amount-due { display: grid; text-align: right; gap: .25rem; font-variant-numeric: tabular-nums; }
.amount-due strong { font-size: 1.4rem; }
.parties, .summary { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; }
.party, .metadata { border: 1px solid #8885; border-radius: 6px; padding: 1rem; }
.details { display: grid; grid-template-columns: minmax(0, auto) minmax(0, 1fr); gap: .3rem .8rem; margin: .75rem 0 0; font-size: .9em; }
.details dt { opacity: .75; }
.details dd { margin: 0; }
.table-scroll { max-width: 100%; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: .9em; }
th, td { padding: .65rem .6rem; border-bottom: 1px solid #8885; vertical-align: top; text-align: left; }
thead th { background: #8881; font-weight: 650; }
.numeric { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.description { min-width: 12rem; white-space: normal; }
.multiline { white-space: pre-wrap; overflow-wrap: anywhere; }
.totals th { font-weight: 400; }
.payable th, .payable td { font-weight: 700; border-top: 2px solid currentColor; }
@media (max-width: 700px) {
	.parties, .summary { grid-template-columns: minmax(0, 1fr); }
	.amount-due { text-align: left; }
	.details { grid-template-columns: minmax(0, 1fr); }
	.details dd { margin-bottom: .35rem; }
}
</style>
