// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { convertTable, parseCsv, parseJson, parseXml } from './data-table-converter.service';

describe('data table converter', () => {
	it('parses quoted CSV, embedded newlines and escaped quotes', () => {
		expect(parseCsv('a,b\r\n"one,two","a""b"\r\n"line\nbreak",')).toEqual({
			headers: ['a', 'b'], rows: [['one,two', 'a"b'], ['line\nbreak', '']],
		});
	});
	it('rejects malformed CSV', () => {
		expect(() => parseCsv('a,b\n"unfinished')).toThrow();
		expect(() => parseCsv('a,b\none')).toThrow();
	});
	it('aligns JSON columns by key', () => {
		expect(parseJson('[{"a":1},{"b":2,"a":3}]')).toEqual({ headers: ['a', 'b'], rows: [['1', ''], ['3', '2']] });
	});
	it('escapes HTML output', () => {
		expect(convertTable('[{"<key>":"<script>"}]', 'json', 'html')).toContain('&lt;script&gt;');
	});
	it('converts flat XML and rejects nested records', () => {
		expect(convertTable('<root><row><name>A &amp; B</name></row></root>', 'xml', 'tsv')).toBe('name\r\nA & B');
		expect(() => parseXml('<root><row><name><nested/></name></row></root>')).toThrow();
		expect(() => parseXml('<!DOCTYPE root><root/>')).toThrow();
	});
});
