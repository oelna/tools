import { useStyleStore } from '@/stores/style.store';
import { themes, type Palette } from '@/themes';

// Derive component styles once per palette, shared across all instances.
export function defineTheme<T>(create: (palette: Palette, dark: boolean) => T) {
  const styles = new Map<Palette, T>();
  for (const { palette } of Object.values(themes)) {
    styles.set(palette.light, create(palette.light, false));
    styles.set(palette.dark, create(palette.dark, true));
  }
  return function useTheme() {
    const store = useStyleStore();
    return computed(() => styles.get(themes[store.themeId].palette[store.mode])!);
  };
}
