export type SpriteImage = { name: string; width: number; height: number };
export type SpritePosition = SpriteImage & { x: number; y: number; className: string };

export function layoutSprites(images: SpriteImage[], gap: number, maxWidth: number) {
	if (!Number.isInteger(gap) || gap < 0 || !Number.isInteger(maxWidth) || maxWidth < 1) {
		throw new Error('Invalid sprite layout settings.');
	}
	let x = 0;
	let y = 0;
	let rowHeight = 0;
	let width = 0;
	const positions: SpritePosition[] = [];
	for (const [index, image] of images.entries()) {
		if (!Number.isInteger(image.width) || !Number.isInteger(image.height) || image.width < 1 || image.height < 1 || image.width > maxWidth) {
			throw new Error('An image exceeds the maximum sheet width or has invalid dimensions.');
		}
		if (x > 0 && x + image.width > maxWidth) {
			x = 0;
			y += rowHeight + gap;
			rowHeight = 0;
		}
		const name = image.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'image';
		positions.push({ ...image, x, y, className: 'sprite-' + (index + 1) + '-' + name });
		width = Math.max(width, x + image.width);
		rowHeight = Math.max(rowHeight, image.height);
		x += image.width + gap;
	}
	const height = y + rowHeight;
	if (width > 8192 || height > 8192 || width * height > 16_777_216) {
		throw new Error('The resulting sprite sheet is too large for this tool.');
	}
	return { width, height, positions };
}

export function spriteCss(positions: SpritePosition[]): string {
	return ['.sprite {\n\tbackground-image: url("sprite.png");\n\tbackground-repeat: no-repeat;\n\tdisplay: inline-block;\n}', ...positions.map(position =>
		'.' + position.className + ' {\n\twidth: ' + position.width + 'px;\n\theight: ' + position.height + 'px;\n\tbackground-position: ' + (-position.x) + 'px ' + (-position.y) + 'px;\n}',
	)].join('\n\n');
}
