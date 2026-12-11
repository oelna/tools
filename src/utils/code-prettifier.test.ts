import { describe, expect, it } from 'vitest';
import { prettifyCode } from './code-prettifier';

describe('code prettifier', () => {
	it('formats CSS with tabs and preserves string values', () => {
		const output = prettifyCode('a{content:"a  b";color:red}', 'css', 'tabs', true);
		expect(output).toContain('\n\tcontent:');
		expect(output).toContain('"a  b"');
	});
	it('formats JavaScript with spaces', () => {
		expect(prettifyCode('function f(){return 1;}', 'javascript', '4', true)).toContain('\n    return 1;');
	});
	it('retains preformatted HTML text', () => {
		expect(prettifyCode('<div><pre>a  b\n c</pre></div>', 'html', 'tabs', true)).toContain('a  b\n c');
	});
});
