import { isValidBIC, validateIBAN } from 'ibantools';

export type Payment = {
	beneficiary: string;
	iban: string;
	bic: string;
	amount: string;
	reference: string;
	remittance: string;
	version: string;
};

const eea = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE'.split(' '));

function validateField(value: string, limit: number, label: string) {
	for (const char of value) {
		const code = char.charCodeAt(0);
		if (code < 32 || code === 127) {
			throw new Error(label + ' must not contain control characters or line breaks.');
		}
	}
	if ([...value].length > limit) {
		throw new Error(label + ' exceeds ' + limit + ' characters.');
	}
}

function validRF(reference: string) {
	if (!/^RF\d{2}[A-Z0-9]{1,21}$/.test(reference)) {
		return false;
	}
	let remainder = 0;
	for (const char of reference.slice(4) + reference.slice(0, 4)) {
		const digits = /[A-Z]/.test(char) ? String(char.charCodeAt(0) - 55) : char;
		for (const digit of digits) {
			remainder = (remainder * 10 + Number(digit)) % 97;
		}
	}
	return remainder === 1;
}

export function buildEpcPayload(payment: Payment): string {
	const { version } = payment;
	if (version !== '001' && version !== '002') {
		throw new Error('Unsupported EPC version.');
	}
	const beneficiary = payment.beneficiary.trim();
	const iban = payment.iban.replace(/ /g, '').toUpperCase();
	const bic = payment.bic.replace(/ /g, '').toUpperCase();
	const amount = payment.amount.trim().replace(',', '.');
	const reference = payment.reference.trim();
	const remittance = payment.remittance.trim();
	for (const [value, limit, label] of [[payment.beneficiary, 70, 'Beneficiary'], [payment.reference, 35, 'Structured reference'], [payment.remittance, 140, 'Remittance']] as const) {
		validateField(value, limit, label);
	}
	if (!beneficiary) {
		throw new Error('Beneficiary is required.');
	}
	if (!validateIBAN(iban).valid) {
		throw new Error('Invalid IBAN.');
	}
	if ((version === '001' || !eea.has(iban.slice(0, 2))) && !bic) {
		throw new Error('BIC is required for version 001 or a non-EEA beneficiary IBAN.');
	}
	if (bic && (!isValidBIC(bic) || bic.slice(4, 6) !== iban.slice(0, 2))) {
		throw new Error('Invalid BIC or BIC country does not match the IBAN.');
	}
	if (amount && (!/^\d{1,9}(?:\.\d{1,2})?$/.test(amount) || Number(amount) < 0.01 || Number(amount) > 999999999.99)) {
		throw new Error('Enter an amount between EUR 0.01 and EUR 999999999.99, with at most two decimal places.');
	}
	if (reference && remittance) {
		throw new Error('Use either a structured creditor reference or unstructured remittance, not both.');
	}
	if (reference && /^RF/i.test(reference) && !validRF(reference.replace(/ /g, '').toUpperCase())) {
		throw new Error('Invalid ISO 11649 RF creditor reference.');
	}
	const normalizedReference = /^RF/i.test(reference) ? reference.replace(/ /g, '').toUpperCase() : reference;
	const fields = ['BCD', version, '1', 'SCT', bic, beneficiary, iban, amount ? 'EUR' + Number(amount).toFixed(2) : '', '', normalizedReference, remittance];
	while (fields.at(-1) === '') {
		fields.pop();
	}
	const payload = fields.join('\n');
	if (new TextEncoder().encode(payload).length > 331) {
		throw new Error('EPC payload exceeds 331 UTF-8 bytes.');
	}
	return payload;
}
