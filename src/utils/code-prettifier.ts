import beautify from 'js-beautify';

export type CodeLanguage = 'css' | 'html' | 'javascript';
export type Indentation = 'tabs' | '2' | '4' | '8';

export function prettifyCode(input: string, language: CodeLanguage, indentation: Indentation, preserveNewlines: boolean): string {
	if (!input.trim()) {
		return '';
	}
	const options = {
		indent_char: ' ',
		indent_size: indentation === 'tabs' ? 1 : Number(indentation),
		indent_with_tabs: indentation === 'tabs',
		eol: '\n',
		preserve_newlines: preserveNewlines,
	};
	if (language === 'css') {
		return beautify.css(input, options);
	}
	if (language === 'html') {
		return beautify.html(input, {
			...options,
			unformatted: ['code', 'pre', 'em', 'strong', 'span', 'textarea'],
			content_unformatted: ['pre', 'textarea'],
			indent_inner_html: true,
		});
	}
	return beautify(input, options);
}
