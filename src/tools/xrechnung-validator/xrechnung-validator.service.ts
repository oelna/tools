export const XRECHNUNG_ID = 'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0';
const NS = {
	cbc: 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2',
	cac: 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2',
	rsm: 'urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100',
	ram: 'urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100',
	udt: 'urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100',
};

export type Check = { field: string; label: string; value: string; passed: boolean };
export type Report = { syntax: string; checks: Check[]; error: string };

function select(root: Element, path: string): Element[] {
	let nodes = [root];
	for (const segment of path.split('/')) {
		const [prefix, local] = segment.split(':');
		nodes = nodes.flatMap(node => Array.from(node.children).filter(child => child.localName === local && child.namespaceURI === NS[prefix as keyof typeof NS]));
	}
	return nodes;
}

function read(root: Element, path: string): string {
	return select(root, path)[0]?.textContent?.trim() ?? '';
}

function check(root: Element, checks: Check[], field: string, label: string, path: string, predicate = (value: string) => Boolean(value)) {
	const value = read(root, path);
	checks.push({ field, label, value, passed: predicate(value) });
}

function endpoint(root: Element, checks: Check[], field: string, label: string, path: string) {
	const element = select(root, path)[0];
	const value = element?.textContent?.trim() ?? '';
	const scheme = element?.getAttribute('schemeID')?.trim() ?? '';
	checks.push({ field, label, value: scheme && value ? scheme + ': ' + value : value, passed: Boolean(value && scheme) });
}

function lines(root: Element, checks: Check[], path: string) {
	const count = select(root, path).length;
	checks.push({ field: 'BG-25', label: 'Invoice lines', value: String(count), passed: count > 0 });
}

export function inspectXRechnung(xml: string): Report {
	const failure = (error: string): Report => ({ syntax: '', checks: [], error });
	if (!xml.trim()) {
		return failure('Enter or upload an invoice XML document.');
	}
	if (xml.length > 10_000_000) {
		return failure('XML exceeds the 10 million character limit.');
	}
	if (/<!DOCTYPE/i.test(xml)) {
		return failure('Document type declarations are not supported.');
	}
	const doc = new DOMParser().parseFromString(xml, 'application/xml');
	if (doc.getElementsByTagNameNS('*', 'parsererror').length || !doc.documentElement) {
		return failure('The document is not well-formed XML.');
	}

	const root = doc.documentElement;
	const checks: Check[] = [];
	const profile = (value: string) => value === XRECHNUNG_ID || value === XRECHNUNG_ID + '#conformant#urn:xeinkauf.de:kosit:extension:xrechnung_3.0';
	const currency = (value: string) => /^[A-Z]{3}$/.test(value);
	const date = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);
	const ublInvoice = root.localName === 'Invoice' && root.namespaceURI === 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2';
	const ublCredit = root.localName === 'CreditNote' && root.namespaceURI === 'urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2';
	if (ublInvoice || ublCredit) {
		check(root, checks, 'BT-24', 'XRechnung 3.0 specification identifier', 'cbc:CustomizationID', profile);
		check(root, checks, 'BT-23', 'Business process identifier', 'cbc:ProfileID');
		check(root, checks, 'BT-1', 'Invoice number', 'cbc:ID');
		check(root, checks, 'BT-2', 'Issue date (YYYY-MM-DD)', 'cbc:IssueDate', date);
		check(root, checks, 'BT-3', 'Document type code', ublCredit ? 'cbc:CreditNoteTypeCode' : 'cbc:InvoiceTypeCode');
		check(root, checks, 'BT-5', 'Currency code (format)', 'cbc:DocumentCurrencyCode', currency);
		check(root, checks, 'BT-10', 'Buyer reference', 'cbc:BuyerReference');
		const supplier = 'cac:AccountingSupplierParty/cac:Party/';
		const buyer = 'cac:AccountingCustomerParty/cac:Party/';
		check(root, checks, 'BT-27', 'Seller name', supplier + 'cac:PartyLegalEntity/cbc:RegistrationName');
		check(root, checks, 'BT-44', 'Buyer name', buyer + 'cac:PartyLegalEntity/cbc:RegistrationName');
		endpoint(root, checks, 'BT-34', 'Seller electronic address and scheme', supplier + 'cbc:EndpointID');
		endpoint(root, checks, 'BT-49', 'Buyer electronic address and scheme', buyer + 'cbc:EndpointID');
		check(root, checks, 'BT-109', 'Total excluding VAT', 'cac:LegalMonetaryTotal/cbc:TaxExclusiveAmount');
		check(root, checks, 'BT-112', 'Total including VAT', 'cac:LegalMonetaryTotal/cbc:TaxInclusiveAmount');
		check(root, checks, 'BT-115', 'Amount due', 'cac:LegalMonetaryTotal/cbc:PayableAmount');
		lines(root, checks, ublCredit ? 'cac:CreditNoteLine' : 'cac:InvoiceLine');
		return { syntax: ublCredit ? 'UBL CreditNote' : 'UBL Invoice', checks, error: '' };
	}

	if (root.localName === 'CrossIndustryInvoice' && root.namespaceURI === NS.rsm) {
		const context = 'rsm:ExchangedDocumentContext/';
		const document = 'rsm:ExchangedDocument/';
		const transaction = 'rsm:SupplyChainTradeTransaction/';
		const agreement = transaction + 'ram:ApplicableHeaderTradeAgreement/';
		const settlement = transaction + 'ram:ApplicableHeaderTradeSettlement/';
		const totals = settlement + 'ram:SpecifiedTradeSettlementHeaderMonetarySummation/';
		check(root, checks, 'BT-24', 'XRechnung 3.0 specification identifier', context + 'ram:GuidelineSpecifiedDocumentContextParameter/ram:ID', profile);
		check(root, checks, 'BT-23', 'Business process identifier', context + 'ram:BusinessProcessSpecifiedDocumentContextParameter/ram:ID');
		check(root, checks, 'BT-1', 'Invoice number', document + 'ram:ID');
		check(root, checks, 'BT-2', 'Issue date (YYYYMMDD)', document + 'ram:IssueDateTime/udt:DateTimeString', value => /^\d{8}$/.test(value));
		check(root, checks, 'BT-3', 'Document type code', document + 'ram:TypeCode');
		check(root, checks, 'BT-5', 'Currency code (format)', settlement + 'ram:InvoiceCurrencyCode', currency);
		check(root, checks, 'BT-10', 'Buyer reference', agreement + 'ram:BuyerReference');
		check(root, checks, 'BT-27', 'Seller name', agreement + 'ram:SellerTradeParty/ram:Name');
		check(root, checks, 'BT-44', 'Buyer name', agreement + 'ram:BuyerTradeParty/ram:Name');
		endpoint(root, checks, 'BT-34', 'Seller electronic address and scheme', agreement + 'ram:SellerTradeParty/ram:URIUniversalCommunication/ram:URIID');
		endpoint(root, checks, 'BT-49', 'Buyer electronic address and scheme', agreement + 'ram:BuyerTradeParty/ram:URIUniversalCommunication/ram:URIID');
		check(root, checks, 'BT-109', 'Total excluding VAT', totals + 'ram:TaxBasisTotalAmount');
		check(root, checks, 'BT-112', 'Total including VAT', totals + 'ram:GrandTotalAmount');
		check(root, checks, 'BT-115', 'Amount due', totals + 'ram:DuePayableAmount');
		lines(root, checks, transaction + 'ram:IncludedSupplyChainTradeLineItem');
		return { syntax: 'UN/CEFACT CII', checks, error: '' };
	}

	return failure('Unsupported document root or namespace. Expected UBL Invoice, UBL CreditNote or UN/CEFACT CrossIndustryInvoice.');
}
