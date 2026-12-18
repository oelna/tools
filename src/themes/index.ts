import original from './original';
import clean from './clean';

export const themes = { original, clean };
export type ThemeId = keyof typeof themes;
export type Palette = typeof original.palette.light;

export function resolveTheme(value: string): ThemeId {
  return Object.hasOwn(themes, value) ? (value as ThemeId) : 'original';
}
