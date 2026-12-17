import { describe, expect, it } from 'vitest';
import { checkContrast, normalizeHex } from './color-contrast-checker.models';

describe('normalizeHex', () => {
  it('accepts short and full hex colors with an optional hash', () => {
    expect(normalizeHex(' abc ')).toBe('#abc');
    expect(normalizeHex('#12AB34')).toBe('#12AB34');
  });

  it.each(['', '#12', 'red', '#1234', '#112233ff', '##fff'])('rejects "%s"', (value) => {
    expect(normalizeHex(value)).toBeUndefined();
  });
});

describe('checkContrast', () => {
  it('keeps the WCAG ratio and reverses APCA polarity when swapping colors', () => {
    const dark = checkContrast('#000', '#fff');
    const light = checkContrast('#fff', '#000');
    expect(dark.ratio).toBe(21);
    expect(light.ratio).toBe(21);
    expect(dark.apca).toBeGreaterThan(0);
    expect(light.apca).toBeLessThan(0);
    expect(dark.normal.AAA).toBe(true);
  });

  it('fails even large text for identical colors', () => {
    const result = checkContrast('#abc', '#aabbcc');
    expect(result.ratio).toBe(1);
    expect(result.large.AA).toBe(false);
  });

  it('uses the unrounded ratio for WCAG thresholds', () => {
    const below = checkContrast('#767776', '#fff');
    expect(below.ratio.toFixed(2)).toBe('4.50');
    expect(below.normal).toEqual({ AA: false, AAA: false });
    expect(below.large).toEqual({ AA: true, AAA: false });

    const above = checkContrast('#767676', '#fff');
    expect(above.normal).toEqual({ AA: true, AAA: false });
    expect(above.large).toEqual({ AA: true, AAA: true });
  });
});
