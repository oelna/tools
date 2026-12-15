import { describe, expect, it } from 'vitest';
import { prettifyCssJs } from './css-js-prettify-minify.service';

describe('CSS/JS prettify indentation', () => {
	it('uses literal tabs for CSS', () => {
		const output = prettifyCssJs('a{color:red}', 'css', '4', true);
		expect(output).toContain('\n\tcolor: red');
	});

	it('uses literal tabs for JavaScript', () => {
		const output = prettifyCssJs('function f(){return 1;}', 'javascript', '4', true);
		expect(output).toContain('\n\treturn 1;');
	});

	it('preserves the custom spaces setting for both languages', () => {
		expect(prettifyCssJs('a{color:red}', 'css', '4', false)).toContain('\n    color: red');
		expect(prettifyCssJs('function f(){return 1;}', 'javascript', '4', false)).toContain('\n    return 1;');
	});
	it('removes inherited space indentation when formatting snippets with tabs', () => {
		expect(prettifyCssJs('    @media screen{a{color:red}}', 'css', '4', true))
			.toBe('@media screen {\n\ta {\n\t\tcolor: red\n\t}\n}');
		expect(prettifyCssJs('    function f(){if(true){return 1;}}', 'javascript', '4', true))
			.toBe('function f() {\n\tif (true) {\n\t\treturn 1;\n\t}\n}');
	});

	it('preserves significant whitespace in strings and template literals', () => {
		const css = prettifyCssJs('    a{content:"a  b"}', 'css', '4', true);
		expect(css).toContain('"a  b"');
		const js = prettifyCssJs('    function f(){return `a\n    b`}', 'javascript', '4', true);
		expect(js).toContain('`a\n    b`');
	});
});
