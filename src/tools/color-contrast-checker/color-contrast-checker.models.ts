import { apcaContrastValue, hex, wcagContrastValue } from 'a11y-color-contrast';

export function normalizeHex(value: string) {
  if (typeof value !== 'string') {
    return undefined;
  }
  const match = /^#?([a-f\d]{3}|[a-f\d]{6})$/i.exec(value.trim());
  return match ? `#${match[1]}` : undefined;
}

export function checkContrast(foreground: string, background: string) {
  const fg = hex(foreground);
  const bg = hex(background);
  const ratio = wcagContrastValue(fg, bg);

  return {
    ratio,
    apca: apcaContrastValue(fg, bg),
    normal: { AA: ratio >= 4.5, AAA: ratio >= 7 },
    large: { AA: ratio >= 3, AAA: ratio >= 4.5 },
  };
}
