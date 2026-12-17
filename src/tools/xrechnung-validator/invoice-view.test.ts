// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { inspectXRechnung } from './xrechnung-validator.service';

function ubl(credit = false) {
	const root = credit ? 'CreditNote' : 'Invoice';
	const quantity = credit ? 'CreditedQuantity' : 'InvoicedQuantity';
	const line = root + 'Line';
	return '<' + root + ' xmlns="urn:oasis:names:specification:ubl:schema:xsd:' + root + '-2" xmlns:b="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2" xmlns:a="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2">' +
		'<b:ID>INV-42</b:ID><b:DocumentCurrencyCode>EUR</b:DocumentCurrencyCode><b:BuyerReference>BR-1</b:BuyerReference>' +
		'<a:AccountingSupplierParty><a:Party><a:PartyLegalEntity><b:RegistrationName>Studio</b:RegistrationName></a:PartyLegalEntity><a:PostalAddress><b:CityName>Mannheim</b:CityName><b:PostalZone>68163</b:PostalZone></a:PostalAddress></a:Party></a:AccountingSupplierParty>' +
		'<a:PaymentMeans><b:PaymentMeansCode>58</b:PaymentMeansCode><a:PayeeFinancialAccount><b:ID>DE123</b:ID></a:PayeeFinancialAccount></a:PaymentMeans>' +
		'<a:TaxTotal><b:TaxAmount currencyID="USD">19.99</b:TaxAmount></a:TaxTotal><a:TaxTotal><b:TaxAmount currencyID="EUR">19.00</b:TaxAmount><a:TaxSubtotal><b:TaxableAmount>100.00</b:TaxableAmount><b:TaxAmount>19.00</b:TaxAmount><a:TaxCategory><b:ID>S</b:ID><b:Percent>19</b:Percent></a:TaxCategory></a:TaxSubtotal></a:TaxTotal>' +
		'<a:LegalMonetaryTotal><b:TaxExclusiveAmount>100.00</b:TaxExclusiveAmount><b:PayableAmount>119.00</b:PayableAmount></a:LegalMonetaryTotal>' +
		'<a:' + line + '><b:ID>1</b:ID><b:' + quantity + ' unitCode="HUR">2</b:' + quantity + '><b:LineExtensionAmount>100.00</b:LineExtensionAmount><a:Item><b:Name>Design &amp; layout</b:Name><b:Description>Artwork</b:Description><a:ClassifiedTaxCategory><b:ID>S</b:ID><b:Percent>19</b:Percent></a:ClassifiedTaxCategory></a:Item><a:Price><b:PriceAmount>50.0000</b:PriceAmount><b:BaseQuantity unitCode="HUR">1</b:BaseQuantity></a:Price></a:' + line + '>' +
		'<a:' + line + '><b:ID>2</b:ID><b:' + quantity + ' unitCode="C62">1</b:' + quantity + '><b:LineExtensionAmount>0.00</b:LineExtensionAmount><a:Item><b:Name>Included item</b:Name><a:ClassifiedTaxCategory><b:ID>Z</b:ID><b:Percent>0</b:Percent></a:ClassifiedTaxCategory></a:Item></a:' + line + '></' + root + '>';
}

const cii = '<r:CrossIndustryInvoice xmlns:r="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" xmlns:a="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100" xmlns:d="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100">' +
	'<r:ExchangedDocument><a:ID>CII-42</a:ID><a:TypeCode>380</a:TypeCode><a:IssueDateTime><d:DateTimeString format="102">20261217</d:DateTimeString></a:IssueDateTime></r:ExchangedDocument><r:SupplyChainTradeTransaction>' +
	'<a:IncludedSupplyChainTradeLineItem><a:AssociatedDocumentLineDocument><a:LineID>7</a:LineID></a:AssociatedDocumentLineDocument><a:SpecifiedTradeProduct><a:Name>Print</a:Name></a:SpecifiedTradeProduct><a:SpecifiedLineTradeAgreement><a:NetPriceProductTradePrice><a:ChargeAmount>20.5000</a:ChargeAmount><a:BasisQuantity unitCode="H87">10</a:BasisQuantity></a:NetPriceProductTradePrice></a:SpecifiedLineTradeAgreement><a:SpecifiedLineTradeDelivery><a:BilledQuantity unitCode="H87">20</a:BilledQuantity></a:SpecifiedLineTradeDelivery><a:SpecifiedLineTradeSettlement><a:ApplicableTradeTax><a:CategoryCode>S</a:CategoryCode><a:RateApplicablePercent>19</a:RateApplicablePercent></a:ApplicableTradeTax><a:SpecifiedTradeSettlementLineMonetarySummation><a:LineTotalAmount>41.00</a:LineTotalAmount></a:SpecifiedTradeSettlementLineMonetarySummation></a:SpecifiedLineTradeSettlement></a:IncludedSupplyChainTradeLineItem>' +
	'<a:ApplicableHeaderTradeAgreement><a:BuyerReference>XYZ</a:BuyerReference><a:BuyerTradeParty><a:Name>Client</a:Name></a:BuyerTradeParty></a:ApplicableHeaderTradeAgreement><a:ApplicableHeaderTradeSettlement><a:InvoiceCurrencyCode>EUR</a:InvoiceCurrencyCode><a:PaymentReference>CII-42</a:PaymentReference><a:SpecifiedTradeSettlementHeaderMonetarySummation><a:TaxBasisTotalAmount>41.00</a:TaxBasisTotalAmount><a:TaxTotalAmount currencyID="EUR">7.79</a:TaxTotalAmount><a:DuePayableAmount>48.79</a:DuePayableAmount></a:SpecifiedTradeSettlementHeaderMonetarySummation></a:ApplicableHeaderTradeSettlement></r:SupplyChainTradeTransaction></r:CrossIndustryInvoice>';

describe('invoice preview extraction', () => {
	it.each([false, true])('extracts all UBL positions including credit notes (%s)', credit => {
		const report = inspectXRechnung(ubl(credit));
		expect(report.error).toBe('');
		expect(report.invoice?.lines).toHaveLength(2);
		expect(report.invoice?.lines[0]).toMatchObject({ id: '1', name: 'Design & layout', quantity: '2', unit: 'HUR', unitPrice: '50.0000', baseQuantity: '1', net: '100.00', vatRate: '19' });
		expect(report.invoice?.lines[1]).toMatchObject({ net: '0.00', vatRate: '0', unitPrice: '' });
		expect(report.invoice?.totals).toContainEqual({ label: 'VAT total', value: '19.00' });
		expect(report.invoice?.taxes).toHaveLength(1);
		expect(report.invoice?.seller.address).toContain('68163 Mannheim');
		expect(report.invoice?.payments[0]).toContainEqual({ label: 'Account / IBAN', value: 'DE123' });
		expect(report.invoice?.amountDue).toBe('119.00');
		expect(report.checks.some(check => !check.passed)).toBe(true);
	});
	it('maps CII line prices, base quantity, dates and settlement values', () => {
		const report = inspectXRechnung(cii);
		expect(report.invoice?.lines[0]).toMatchObject({ id: '7', name: 'Print', quantity: '20', unit: 'H87', unitPrice: '20.5000', baseQuantity: '10', net: '41.00' });
		expect(report.invoice?.issueDate).toBe('2026-12-17');
		expect(report.invoice?.amountDue).toBe('48.79');
		expect(report.invoice?.buyer.name).toBe('Client');
		expect(report.invoice?.payments[0]).toContainEqual({ label: 'Payment reference', value: 'CII-42' });
	});
	it('does not expose a preview for unsupported or malformed documents', () => {
		expect(inspectXRechnung('<Invoice/>').invoice).toBeUndefined();
		expect(inspectXRechnung('<broken>').invoice).toBeUndefined();
	});
});
