const entities: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
};

function validXmlCodePoint(code: number): boolean {
	return code === 9 || code === 10 || code === 13 || (code >= 32 && code <= 0xD7FF) || (code >= 0xE000 && code <= 0xFFFD) || (code >= 0x10000 && code <= 0x10FFFF);
}

export function escapeXml(input: string): string {
	return input.replace(/[&<>"']/g, char => '&' + Object.keys(entities).find(key => entities[key] === char) + ';');
}

export function unescapeXml(input: string): string {
	return input.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, (entity, name: string) => {
		if (!name.startsWith('#')) {
			return entities[name] ?? entity;
		}
		const code = name.startsWith('#x') ? Number.parseInt(name.slice(2), 16) : Number.parseInt(name.slice(1), 10);
		return validXmlCodePoint(code) ? String.fromCodePoint(code) : entity;
	});
}

export function stripXml(input: string): string {
	if (!input.trim()) {
		return '';
	}
	if (/<!DOCTYPE/i.test(input)) {
		throw new Error('XML document types are not supported.');
	}
	const doc = new DOMParser().parseFromString(input, 'application/xml');
	if (doc.getElementsByTagNameNS('*', 'parsererror').length || !doc.documentElement) {
		throw new Error('Enter a well-formed XML document with a single root element.');
	}
	return doc.documentElement.textContent ?? '';
}
