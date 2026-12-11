// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { escapeXml, stripXml, unescapeXml } from './xml-text-utilities.service';

describe('XML text utilities', () => {
	it('escapes all five XML entities', () => {
		expect(escapeXml('<>&"\'')).toBe('&lt;&gt;&amp;&quot;&apos;');
	});
	it('decodes entities once and preserves invalid references', () => {
		expect(unescapeXml('&amp;lt; &#65; &#x1F600; &#0; &unknown;')).toBe('&lt; A 😀 &#0; &unknown;');
	});
	it('extracts text including CDATA and excludes comments', () => {
		expect(stripXml('<a>Hello<!-- ignored --><b> world</b><![CDATA[!]]></a>')).toBe('Hello world!');
		expect(() => stripXml('<a>')).toThrow();
	});
});
