export const NS = {
	cbc: 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2',
	cac: 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2',
	rsm: 'urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100',
	ram: 'urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100',
	udt: 'urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100',
};

export function select(root: Element, path: string): Element[] {
	let nodes = [root];
	for (const segment of path.split('/')) {
		const [prefix, local] = segment.split(':');
		nodes = nodes.flatMap(node => Array.from(node.children).filter(child => child.localName === local && child.namespaceURI === NS[prefix as keyof typeof NS]));
	}
	return nodes;
}

export function read(root: Element, path: string): string {
	return select(root, path)[0]?.textContent?.trim() ?? '';
}
