import { describe, expect, it } from 'vitest';
import { createPreview } from './html-css-js-playground.service';

describe('playground preview', () => {
	it('keeps closing script tags inside the encoded payload', () => {
		const result = createPreview('</script><h1>Test</h1>', '', 'console.log("</script>")');
		expect(result.match(/<\/script>/g)).toHaveLength(1);
		expect(result).toContain('\\u003c/script>');
		expect(result).toContain('Content-Security-Policy');
	});
});
