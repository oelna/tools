import { palette } from './palette';
import { darkThemeOverrides, lightThemeOverrides } from './naive';

export default {
  name: 'Original',
  compact: false,
  palette,
  overrides: { light: lightThemeOverrides, dark: darkThemeOverrides },
};
