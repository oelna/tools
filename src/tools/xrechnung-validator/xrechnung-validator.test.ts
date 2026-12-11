// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { inspectXRechnung, XRECHNUNG_ID } from './xrechnung-validator.service';

describe('XRechnung preflight', () => {
	it('rejects malformed or unrelated XML', () => {
		expect(inspectXRechnung('<Invoice>').error).toBeTruthy();
		expect(inspectXRechnung('<Invoice/>').error).toBeTruthy();
		expect(inspectXRechnung('<!DOCTYPE Invoice><Invoice/>').error).toBeTruthy();
	});
	it('recognizes UBL regardless of namespace prefixes and finds missing fields', () => {
		const report = inspectXRechnung('<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:b="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"><b:CustomizationID>' + XRECHNUNG_ID + '</b:CustomizationID><b:ID>2026-01</b:ID></Invoice>');
		expect(report.syntax).toBe('UBL Invoice');
		expect(report.checks.find(check => check.field === 'BT-24')?.passed).toBe(true);
		expect(report.checks.find(check => check.field === 'BT-10')?.passed).toBe(false);
	});
	it('recognizes CII and does not accept a wrong namespace for a business term', () => {
		const report = inspectXRechnung('<r:CrossIndustryInvoice xmlns:r="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"><r:ExchangedDocument><ID>123</ID></r:ExchangedDocument></r:CrossIndustryInvoice>');
		expect(report.syntax).toBe('UN/CEFACT CII');
		expect(report.checks.find(check => check.field === 'BT-1')?.passed).toBe(false);
	});
});
