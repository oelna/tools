import { css as cssBeautify, js as jsBeautify } from 'js-beautify';

export function prettifyCssJs(input: string, language: string, indentSize: string, useTabs: boolean): string {
	const options = {
		indent_size: useTabs ? 1 : Number.parseInt(indentSize, 10) || 2,
		indent_char: ' ',
		indent_with_tabs: useTabs,
	};

	return language === 'css' ? cssBeautify(input, options) : jsBeautify(input, options);
}
