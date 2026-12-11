export function createPreview(html: string, css: string, javascript: string): string {
	const payload = JSON.stringify({ html, css, javascript }).replace(/</g, '\\u003c');
	return [
		'<!doctype html><html lang="en"><head><meta charset="utf-8">',
		'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; form-action \'none\'; base-uri \'none\'">',
		'<meta name="viewport" content="width=device-width, initial-scale=1"></head><body>',
		'<div id="playground"></div>',
		'<script>',
		'const source = ' + payload + ';',
		'const style = document.createElement("style");',
		'style.textContent = source.css; document.head.append(style);',
		'document.getElementById("playground").innerHTML = source.html;',
		'const script = document.createElement("script");',
		'script.textContent = source.javascript; document.body.append(script);',
		'</script></body></html>',
	].join('\n');
}
