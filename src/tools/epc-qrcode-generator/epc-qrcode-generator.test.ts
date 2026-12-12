import { describe, expect, it } from 'vitest';
import { buildEpcPayload } from './epc-qrcode-generator.service';

const payment = { beneficiary: 'Franz Mustermann', iban: 'DE71 1102 2033 0123 4567 89', bic: '', amount: '12,30', reference: '', remittance: 'Invoice 123', version: '002' };

describe('EPC Girocode payload', () => {
	it('normalizes IBAN and decimal separator and preserves field positions', () => {
		expect(buildEpcPayload(payment)).toBe('BCD\n002\n1\nSCT\n\nFranz Mustermann\nDE71110220330123456789\nEUR12.30\n\n\nInvoice 123');
	});
	it('omits empty trailing fields and permits no amount', () => {
		expect(buildEpcPayload({ ...payment, amount: '', remittance: '' }).endsWith('DE71110220330123456789')).toBe(true);
	});
	it('rejects conflicting remittance fields, invalid amounts and missing BIC for v1', () => {
		expect(() => buildEpcPayload({ ...payment, reference: 'RF18539007547034' })).toThrow();
		expect(() => buildEpcPayload({ ...payment, amount: '0' })).toThrow();
		expect(() => buildEpcPayload({ ...payment, version: '001' })).toThrow();
	});
	it('rejects excessive UTF-8 bytes and embedded newlines', () => {
		expect(() => buildEpcPayload({ ...payment, remittance: '界'.repeat(140) })).toThrow();
		expect(() => buildEpcPayload({ ...payment, beneficiary: 'A\nB' })).toThrow();
	});
	it.each([0, 13, 127])('rejects control character %i in payment text', (code) => {
		const remittance = 'Invoice' + String.fromCharCode(code) + '123';
		expect(() => buildEpcPayload({ ...payment, remittance })).toThrow(
			'Remittance must not contain control characters or line breaks.',
		);
	});
	it('accepts UTF-8 accents in the beneficiary', () => {
		expect(buildEpcPayload({ ...payment, beneficiary: 'Jörg Müller' }).split('\n')[5]).toBe('Jörg Müller');
	});
});
