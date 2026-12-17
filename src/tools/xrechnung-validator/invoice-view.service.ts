import { read, select } from './invoice-xml';

export type Field = { label: string; value: string };
export type Party = { name: string; address: string[]; details: Field[] };
export type InvoiceLine = {
	id: string; name: string; description: string; note: string; identifiers: string[];
	quantity: string; unit: string; unitPrice: string; baseQuantity: string; baseUnit: string;
	vatCategory: string; vatRate: string; net: string; adjustments: Field[];
};
export type TaxBreakdown = { category: string; rate: string; taxable: string; tax: string; reason: string };
export type InvoiceView = {
	number: string; issueDate: string; dueDate: string; typeCode: string; currency: string;
	seller: Party; buyer: Party; metadata: Field[]; lines: InvoiceLine[];
	taxes: TaxBreakdown[]; totals: Field[]; amountDue: string; payments: Field[][]; notes: string[];
};
type Syntax = 'ubl' | 'ubl-credit' | 'cii';

function attr(root: Element, path: string, name: string): string {
	return select(root, path)[0]?.getAttribute(name)?.trim() ?? '';
}

function fields(root: Element, mapping: Record<string, string>, prefix = ''): Field[] {
	return Object.entries(mapping).flatMap(([label, path]) => select(root, prefix + path).map(node => ({
		label, value: node.textContent?.trim() ?? '',
	}))).filter(field => field.value !== '');
}

function values(root: Element, path: string): string[] {
	return select(root, path).map(node => node.textContent?.trim() ?? '').filter(Boolean);
}

function joined(...parts: string[]): string {
	return parts.filter(Boolean).join(' ');
}

function displayDate(value: string): string {
	return /^\d{8}$/.test(value) ? value.slice(0, 4) + '-' + value.slice(4, 6) + '-' + value.slice(6) : value;
}

function partyUbl(root: Element, p: string): Party {
	const a = p + 'cac:PostalAddress/';
	return {
		name: read(root, p + 'cac:PartyLegalEntity/cbc:RegistrationName') || read(root, p + 'cac:PartyName/cbc:Name'),
		address: [
			read(root, a + 'cbc:StreetName'), read(root, a + 'cbc:AdditionalStreetName'),
			...values(root, a + 'cac:AddressLine/cbc:Line'),
			joined(read(root, a + 'cbc:PostalZone'), read(root, a + 'cbc:CityName')),
			read(root, a + 'cbc:CountrySubentity'), read(root, a + 'cac:Country/cbc:IdentificationCode'),
		].filter(Boolean),
		details: fields(root, {
			'VAT / tax ID': 'cac:PartyTaxScheme/cbc:CompanyID', 'Legal registration': 'cac:PartyLegalEntity/cbc:CompanyID',
			'Electronic address': 'cbc:EndpointID', 'Contact': 'cac:Contact/cbc:Name',
			'Email': 'cac:Contact/cbc:ElectronicMail', 'Phone': 'cac:Contact/cbc:Telephone',
		}, p),
	};
}

function partyCii(root: Element, p: string): Party {
	const a = p + 'ram:PostalTradeAddress/';
	return {
		name: read(root, p + 'ram:Name'),
		address: [
			read(root, a + 'ram:LineOne'), read(root, a + 'ram:LineTwo'), read(root, a + 'ram:LineThree'),
			joined(read(root, a + 'ram:PostcodeCode'), read(root, a + 'ram:CityName')),
			read(root, a + 'ram:CountrySubDivisionName'), read(root, a + 'ram:CountryID'),
		].filter(Boolean),
		details: fields(root, {
			'VAT / tax ID': 'ram:SpecifiedTaxRegistration/ram:ID', 'Legal registration': 'ram:SpecifiedLegalOrganization/ram:ID',
			'Electronic address': 'ram:URIUniversalCommunication/ram:URIID', 'Contact': 'ram:DefinedTradeContact/ram:PersonName',
			'Email': 'ram:DefinedTradeContact/ram:EmailURIUniversalCommunication/ram:URIID',
			'Phone': 'ram:DefinedTradeContact/ram:TelephoneUniversalCommunication/ram:CompleteNumber',
		}, p),
	};
}

function adjustments(root: Element, path: string, cii: boolean): Field[] {
	return select(root, path).map(node => {
		const charge = read(node, cii ? 'ram:ChargeIndicator/udt:Indicator' : 'cbc:ChargeIndicator');
		const label = charge === 'true' || charge === '1' ? 'Charge' : charge === 'false' || charge === '0' ? 'Allowance' : 'Adjustment';
		const reason = read(node, cii ? 'ram:Reason' : 'cbc:AllowanceChargeReason');
		return { label: reason ? label + ': ' + reason : label, value: read(node, cii ? 'ram:ActualAmount' : 'cbc:Amount') };
	});
}

function ublLine(line: Element, credit: boolean): InvoiceLine {
	const quantity = credit ? 'cbc:CreditedQuantity' : 'cbc:InvoicedQuantity';
	const item = 'cac:Item/';
	const tax = item + 'cac:ClassifiedTaxCategory/';
	return {
		id: read(line, 'cbc:ID'), name: read(line, item + 'cbc:Name'),
		description: values(line, item + 'cbc:Description').join('\n'), note: values(line, 'cbc:Note').join('\n'),
		identifiers: [...values(line, item + 'cac:SellersItemIdentification/cbc:ID'), ...values(line, item + 'cac:BuyersItemIdentification/cbc:ID')],
		quantity: read(line, quantity), unit: attr(line, quantity, 'unitCode'),
		unitPrice: read(line, 'cac:Price/cbc:PriceAmount'), baseQuantity: read(line, 'cac:Price/cbc:BaseQuantity'),
		baseUnit: attr(line, 'cac:Price/cbc:BaseQuantity', 'unitCode'),
		vatCategory: read(line, tax + 'cbc:ID'), vatRate: read(line, tax + 'cbc:Percent'),
		net: read(line, 'cbc:LineExtensionAmount'), adjustments: adjustments(line, 'cac:AllowanceCharge', false),
	};
}

function ciiLine(line: Element): InvoiceLine {
	const item = 'ram:SpecifiedTradeProduct/';
	const price = 'ram:SpecifiedLineTradeAgreement/ram:NetPriceProductTradePrice/';
	const quantity = 'ram:SpecifiedLineTradeDelivery/ram:BilledQuantity';
	const s = 'ram:SpecifiedLineTradeSettlement/';
	const tax = s + 'ram:ApplicableTradeTax/';
	return {
		id: read(line, 'ram:AssociatedDocumentLineDocument/ram:LineID'), name: read(line, item + 'ram:Name'),
		description: values(line, item + 'ram:Description').join('\n'),
		note: values(line, 'ram:AssociatedDocumentLineDocument/ram:IncludedNote/ram:Content').join('\n'),
		identifiers: [...values(line, item + 'ram:SellerAssignedID'), ...values(line, item + 'ram:BuyerAssignedID')],
		quantity: read(line, quantity), unit: attr(line, quantity, 'unitCode'),
		unitPrice: read(line, price + 'ram:ChargeAmount'), baseQuantity: read(line, price + 'ram:BasisQuantity'),
		baseUnit: attr(line, price + 'ram:BasisQuantity', 'unitCode'),
		vatCategory: read(line, tax + 'ram:CategoryCode'), vatRate: read(line, tax + 'ram:RateApplicablePercent'),
		net: read(line, s + 'ram:SpecifiedTradeSettlementLineMonetarySummation/ram:LineTotalAmount'),
		adjustments: adjustments(line, s + 'ram:SpecifiedTradeAllowanceCharge', true),
	};
}

// Keep declared decimal strings; select the invoice currency, not the accounting currency.
function taxAmount(root: Element, path: string, currency: string): Field[] {
	const nodes = select(root, path);
	const match = nodes.find(node => currency && node.getAttribute('currencyID') === currency)
		?? nodes.find(node => !node.getAttribute('currencyID'));
	const value = match?.textContent?.trim() ?? '';
	return value === '' ? [] : [{ label: 'VAT total', value }];
}

function ubl(root: Element, credit: boolean): InvoiceView {
	const currency = read(root, 'cbc:DocumentCurrencyCode');
	const total = 'cac:LegalMonetaryTotal/';
	return {
		number: read(root, 'cbc:ID'), issueDate: read(root, 'cbc:IssueDate'), dueDate: read(root, 'cbc:DueDate'),
		typeCode: read(root, credit ? 'cbc:CreditNoteTypeCode' : 'cbc:InvoiceTypeCode'), currency,
		seller: partyUbl(root, 'cac:AccountingSupplierParty/cac:Party/'),
		buyer: partyUbl(root, 'cac:AccountingCustomerParty/cac:Party/'),
		metadata: fields(root, {
			'Buyer reference': 'cbc:BuyerReference', 'Order reference': 'cac:OrderReference/cbc:ID',
			'Contract reference': 'cac:ContractDocumentReference/cbc:ID', 'Project reference': 'cac:ProjectReference/cbc:ID',
			'Preceding invoice': 'cac:BillingReference/cac:InvoiceDocumentReference/cbc:ID',
			'Delivery date': 'cac:Delivery/cbc:ActualDeliveryDate', 'Period start': 'cac:InvoicePeriod/cbc:StartDate', 'Period end': 'cac:InvoicePeriod/cbc:EndDate',
		}),
		lines: select(root, credit ? 'cac:CreditNoteLine' : 'cac:InvoiceLine').map(line => ublLine(line, credit)),
		taxes: select(root, 'cac:TaxTotal').flatMap(node => {
			const code = attr(node, 'cbc:TaxAmount', 'currencyID');
			if (currency && code && currency !== code) {
				return [];
			}
			return select(node, 'cac:TaxSubtotal').map(tax => ({
				category: read(tax, 'cac:TaxCategory/cbc:ID'), rate: read(tax, 'cac:TaxCategory/cbc:Percent'),
				taxable: read(tax, 'cbc:TaxableAmount'), tax: read(tax, 'cbc:TaxAmount'),
				reason: joined(read(tax, 'cac:TaxCategory/cbc:TaxExemptionReasonCode'), read(tax, 'cac:TaxCategory/cbc:TaxExemptionReason')),
			}));
		}),
		totals: [
			...fields(root, { 'Line net total': 'cbc:LineExtensionAmount', 'Document allowances': 'cbc:AllowanceTotalAmount', 'Document charges': 'cbc:ChargeTotalAmount', 'Net total': 'cbc:TaxExclusiveAmount' }, total),
			...taxAmount(root, 'cac:TaxTotal/cbc:TaxAmount', currency),
			...fields(root, { 'Gross total': 'cbc:TaxInclusiveAmount', 'Prepaid amount': 'cbc:PrepaidAmount', 'Rounding': 'cbc:PayableRoundingAmount' }, total),
		],
		amountDue: read(root, total + 'cbc:PayableAmount'),
		payments: select(root, 'cac:PaymentMeans').map(node => fields(node, {
			'Payment method code': 'cbc:PaymentMeansCode', 'Payment reference': 'cbc:PaymentID',
			'Account holder': 'cac:PayeeFinancialAccount/cbc:Name', 'Account / IBAN': 'cac:PayeeFinancialAccount/cbc:ID',
			'BIC / bank ID': 'cac:PayeeFinancialAccount/cac:FinancialInstitutionBranch/cbc:ID', 'Mandate reference': 'cac:PaymentMandate/cbc:ID',
		})),
		notes: [...values(root, 'cbc:Note'), ...values(root, 'cac:PaymentTerms/cbc:Note')],
	};
}

function cii(root: Element): InvoiceView {
	const doc = 'rsm:ExchangedDocument/';
	const tx = 'rsm:SupplyChainTradeTransaction/';
	const a = tx + 'ram:ApplicableHeaderTradeAgreement/';
	const d = tx + 'ram:ApplicableHeaderTradeDelivery/';
	const s = tx + 'ram:ApplicableHeaderTradeSettlement/';
	const total = s + 'ram:SpecifiedTradeSettlementHeaderMonetarySummation/';
	const currency = read(root, s + 'ram:InvoiceCurrencyCode');
	const metadata = fields(root, {
		'Buyer reference': a + 'ram:BuyerReference', 'Order reference': a + 'ram:BuyerOrderReferencedDocument/ram:IssuerAssignedID',
		'Contract reference': a + 'ram:ContractReferencedDocument/ram:IssuerAssignedID', 'Project reference': a + 'ram:SpecifiedProcuringProject/ram:ID',
		'Preceding invoice': s + 'ram:InvoiceReferencedDocument/ram:IssuerAssignedID',
		'Delivery date': d + 'ram:ActualDeliverySupplyChainEvent/ram:OccurrenceDateTime/udt:DateTimeString',
		'Period start': s + 'ram:BillingSpecifiedPeriod/ram:StartDateTime/udt:DateTimeString', 'Period end': s + 'ram:BillingSpecifiedPeriod/ram:EndDateTime/udt:DateTimeString',
	});
	for (const field of metadata) {
		if (['Delivery date', 'Period start', 'Period end'].includes(field.label)) {
			field.value = displayDate(field.value);
		}
	}
	return {
		number: read(root, doc + 'ram:ID'), issueDate: displayDate(read(root, doc + 'ram:IssueDateTime/udt:DateTimeString')),
		dueDate: displayDate(read(root, s + 'ram:SpecifiedTradePaymentTerms/ram:DueDateDateTime/udt:DateTimeString')),
		typeCode: read(root, doc + 'ram:TypeCode'), currency,
		seller: partyCii(root, a + 'ram:SellerTradeParty/'), buyer: partyCii(root, a + 'ram:BuyerTradeParty/'), metadata,
		lines: select(root, tx + 'ram:IncludedSupplyChainTradeLineItem').map(ciiLine),
		taxes: select(root, s + 'ram:ApplicableTradeTax').map(tax => ({
			category: read(tax, 'ram:CategoryCode'), rate: read(tax, 'ram:RateApplicablePercent'),
			taxable: read(tax, 'ram:BasisAmount'), tax: read(tax, 'ram:CalculatedAmount'),
			reason: joined(read(tax, 'ram:ExemptionReasonCode'), read(tax, 'ram:ExemptionReason')),
		})),
		totals: [
			...fields(root, { 'Line net total': 'ram:LineTotalAmount', 'Document allowances': 'ram:AllowanceTotalAmount', 'Document charges': 'ram:ChargeTotalAmount', 'Net total': 'ram:TaxBasisTotalAmount' }, total),
			...taxAmount(root, total + 'ram:TaxTotalAmount', currency),
			...fields(root, { 'Gross total': 'ram:GrandTotalAmount', 'Prepaid amount': 'ram:TotalPrepaidAmount', 'Rounding': 'ram:RoundingAmount' }, total),
		],
		amountDue: read(root, total + 'ram:DuePayableAmount'),
		payments: [
			fields(root, { 'Payment reference': s + 'ram:PaymentReference' }),
			...select(root, s + 'ram:SpecifiedTradeSettlementPaymentMeans').map(node => fields(node, {
				'Payment method code': 'ram:TypeCode', 'Payment method': 'ram:Information',
				'Account holder': 'ram:PayeePartyCreditorFinancialAccount/ram:AccountName',
				'Account / IBAN': 'ram:PayeePartyCreditorFinancialAccount/ram:IBANID',
				'BIC / bank ID': 'ram:PayeeSpecifiedCreditorFinancialInstitution/ram:BICID',
			})),
		].filter(payment => payment.length),
		notes: [...values(root, doc + 'ram:IncludedNote/ram:Content'), ...values(root, s + 'ram:SpecifiedTradePaymentTerms/ram:Description')],
	};
}

export function extractInvoice(root: Element, syntax: Syntax): InvoiceView {
	return syntax === 'cii' ? cii(root) : ubl(root, syntax === 'ubl-credit');
}
