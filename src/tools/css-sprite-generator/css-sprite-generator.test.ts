import { describe, expect, it } from 'vitest';
import { layoutSprites, spriteCss } from './css-sprite-generator.service';

describe('CSS sprite layout', () => {
	it('wraps images and accounts for spacing', () => {
		const result = layoutSprites([{ name: 'a.png', width: 10, height: 20 }, { name: 'a.png', width: 10, height: 5 }], 2, 20);
		expect(result.width).toBe(10);
		expect(result.height).toBe(27);
		expect(result.positions.map(({ x, y }) => [x, y])).toEqual([[0, 0], [0, 22]]);
		expect(spriteCss(result.positions)).toContain('background-position: 0px -22px');
		expect(result.positions[0].className).not.toBe(result.positions[1].className);
	});
	it('rejects oversize images', () => {
		expect(() => layoutSprites([{ name: 'a', width: 21, height: 10 }], 0, 20)).toThrow();
	});
});
