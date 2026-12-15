import { expect, test } from '@playwright/test';

test.describe('CSS/JS prettify clipboard', () => {
	test('copies exact literal tabs from the output button', async ({ page, context, browserName }) => {
		test.skip(browserName !== 'chromium', 'Reading the system clipboard via Playwright permissions is Chromium-specific.');
		await context.grantPermissions(['clipboard-read', 'clipboard-write']);
		await page.goto('/css-js-prettify-minify');
		const input = page.getByTestId('css-js-prettify-input');
		await input.fill('    function f(){if(true){return 1;}}');
		await page.getByText('Use tabs', { exact: true }).click();
		const expected = 'function f() {\n\tif (true) {\n\t\treturn 1;\n\t}\n}';
		await page.getByTestId('css-js-prettified-output').getByRole('button').click();
		await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
	});
});
