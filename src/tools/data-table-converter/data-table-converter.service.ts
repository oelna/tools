export type Table = { headers: string[]; rows: string[][] };
export type InputFormat = 'csv' | 'json' | 'xml';
export type OutputFormat = 'html' | 'csv' | 'tsv';

export function escapeMarkup(value: string): string {
	return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export function parseCsv(input: string): Table {
	const records: string[][] = [];
	let row: string[] = [];
	let cell = '';
	let quoted = false;
	let closed = false;
	const source = input.replace(/^\uFEFF/, '');

	function finishCell() {
		row.push(cell);
		cell = '';
		closed = false;
	}

	function finishRow() {
		finishCell();
		records.push(row);
		row = [];
	}

	for (let i = 0; i < source.length; i++) {
		const char = source[i];
		if (quoted) {
			if (char === '"' && source[i + 1] === '"') {
				cell += '"';
				i++;
			} else if (char === '"') {
				quoted = false;
				closed = true;
			} else {
				cell += char;
			}
		} else if (char === ',') {
			finishCell();
		} else if (char === '\r' || char === '\n') {
			finishRow();
			if (char === '\r' && source[i + 1] === '\n') {
				i++;
			}
		} else if (closed) {
			throw new Error('Unexpected character after a quoted CSV field.');
		} else if (char === '"') {
			if (cell !== '') {
				throw new Error('Unexpected quote in an unquoted CSV field.');
			}
			quoted = true;
		} else {
			cell += char;
		}
	}
	if (quoted) {
		throw new Error('Unclosed quoted CSV field.');
	}
	if (row.length || cell !== '' || closed) {
		finishRow();
	}
	const headers = records.shift() ?? [];
	if (records.some(record => record.length !== headers.length)) {
		throw new Error('Every CSV row must have the same number of fields as the header.');
	}
	return { headers, rows: records };
}

function stringifyCell(value: unknown): string {
	if (value === null || value === undefined) {
		return '';
	}
	return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

function recordsToTable(records: Record<string, unknown>[]): Table {
	const headers = [...new Set(records.flatMap(record => Object.keys(record)))];
	return {
		headers,
		rows: records.map(record => headers.map(header => stringifyCell(Object.hasOwn(record, header) ? record[header] : undefined))),
	};
}

export function parseJson(input: string): Table {
	const parsed: unknown = JSON.parse(input);
	const records: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
	if (!records.every(record => record !== null && typeof record === 'object' && !Array.isArray(record))) {
		throw new Error('Expected a JSON object or an array of objects.');
	}
	return recordsToTable(records as Record<string, unknown>[]);
}

export function parseXml(input: string): Table {
	if (/<!DOCTYPE/i.test(input)) {
		throw new Error('XML document types are not supported.');
	}
	const doc = new DOMParser().parseFromString(input, 'application/xml');
	if (doc.getElementsByTagNameNS('*', 'parsererror').length || !doc.documentElement) {
		throw new Error('Invalid XML document.');
	}
	const elements = Array.from(doc.documentElement.children);
	if (elements.some(element => element.tagName !== elements[0]?.tagName)) {
		throw new Error('Expected a root containing repeated record elements of the same name.');
	}
	const records = elements.map(element => {
		const fields = new Map<string, string>();
		for (const attribute of Array.from(element.attributes)) {
			fields.set('@' + attribute.name, attribute.value);
		}
		for (const field of Array.from(element.children)) {
			if (field.children.length || field.attributes.length || fields.has(field.tagName)) {
				throw new Error('Only flat XML records with unique, attribute-free child fields are supported.');
			}
			fields.set(field.tagName, field.textContent ?? '');
		}
		if (Array.from(element.childNodes).some(node => (node.nodeType === 3 || node.nodeType === 4) && node.textContent?.trim())) {
			throw new Error('Mixed XML record content is not supported.');
		}
		return Object.fromEntries(fields);
	});
	return recordsToTable(records);
}

export function formatTable(table: Table, format: OutputFormat): string {
	if (format === 'html') {
		const row = (cells: string[], tag: 'th' | 'td') =>
			'\t\t<tr>\n' + cells.map(cell => '\t\t\t<' + tag + '>' + escapeMarkup(cell) + '</' + tag + '>').join('\n') + '\n\t\t</tr>';
		return ['<table>', '\t<thead>', row(table.headers, 'th'), '\t</thead>', '\t<tbody>', ...table.rows.map(cells => row(cells, 'td')), '\t</tbody>', '</table>'].join('\n');
	}
	const delimiter = format === 'tsv' ? '\t' : ',';
	return [table.headers, ...table.rows].map(row => row.map(cell => {
		return cell.includes(delimiter) || /["\r\n]/.test(cell) ? '"' + cell.replace(/"/g, '""') + '"' : cell;
	}).join(delimiter)).join('\r\n');
}

export function convertTable(input: string, from: InputFormat, to: OutputFormat): string {
	if (!input.trim()) {
		return '';
	}
	const parsers = { csv: parseCsv, json: parseJson, xml: parseXml };
	return formatTable(parsers[from](input), to);
}
