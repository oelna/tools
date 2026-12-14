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
});
