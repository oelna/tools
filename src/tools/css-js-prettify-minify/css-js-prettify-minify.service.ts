import { css as cssBeautify, js as jsBeautify } from 'js-beautify';

export function prettifyCssJs(input: string, language: string, indentSize: string, useTabs: boolean): string {
	const options = {
		indent_size: useTabs ? 4 : Number.parseInt(indentSize, 10) || 2,
		indent_char: useTabs ? '\t' : ' ',
		indent_with_tabs: useTabs,
	};

	// js-beautify retains the first line's indentation as a prefix for the entire
	// output. Start at column zero in tab mode so a space-indented snippet does
	// not introduce spaces before the newly generated tabs.
	const source = useTabs ? input.trimStart() : input;
	return language === 'css' ? cssBeautify(source, options) : jsBeautify(source, options);
}
