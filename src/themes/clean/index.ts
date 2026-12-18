import type { GlobalThemeOverrides } from 'naive-ui';
import original from '../original';
import './style.less';

function createMode(dark: boolean) {
  const mode = dark ? 'dark' : 'light';
  const base = original.palette[mode];
  const page = dark ? '#0f1218' : '#f6f7fb';
  const surface = dark ? '#171b24' : '#ffffff';
  const subtle = dark ? '#1d2230' : '#f1f3f8';
  const border = dark ? '#2a3142' : '#dfe3ec';
  const text = dark ? '#edf0fa' : '#1a1f2e';
  const muted = dark ? '#aab4ca' : '#5b6478';
  const primary = {
    color: dark ? '#a5b4fc' : '#4f46e5',
    colorHover: dark ? '#c7d2fe' : '#4338ca',
    colorPressed: dark ? '#818cf8' : '#3730a3',
    colorFaded: dark ? '#292d50' : '#eef0ff',
  };

  const palette = {
    ...base,
    background: surface,
    loading_background: page,
    text: { baseColor: text, mutedColor: muted },
    primary,
    default: { color: subtle, colorHover: border, colorPressed: primary.colorFaded },
    card: { backgroundColor: surface, borderColor: border },
    field: { backgroundColor: surface, borderColor: border, hover: subtle, focus: { backgroundColor: surface } },
  };

  const overrides: GlobalThemeOverrides = {
    ...original.overrides[mode],
    common: {
      fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
      fontFamilyMono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      borderRadius: '8px',
      borderRadiusSmall: '6px',
      bodyColor: page,
      cardColor: surface,
      modalColor: surface,
      popoverColor: surface,
      inputColor: surface,
      hoverColor: subtle,
      borderColor: border,
      dividerColor: border,
      textColor1: text,
      textColor2: text,
      textColor3: muted,
      primaryColor: primary.color,
      primaryColorHover: primary.colorHover,
      primaryColorPressed: primary.colorPressed,
      primaryColorSuppl: primary.color,
    },
    Layout: { color: page, siderColor: surface, siderBorderColor: border },
    Card: { color: surface, borderColor: border, borderRadius: '12px' },
    Table: { tdColor: surface, thColor: subtle },
    Notification: { color: surface },
    AutoComplete: { peers: { InternalSelectMenu: { height: '500px', color: surface } } },
  };
  return { palette, overrides };
}

const light = createMode(false);
const dark = createMode(true);

export default {
  name: 'Clean',
  compact: true,
  palette: { light: light.palette, dark: dark.palette },
  overrides: { light: light.overrides, dark: dark.overrides },
} satisfies typeof original;
