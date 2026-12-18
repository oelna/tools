import { defineTheme } from '../theme/theme.models';

export const useTheme = defineTheme(({ primary }) => ({
  default: {
    textColor: primary.color,
    hover: { textColor: primary.colorHover },
    pressed: { textColor: primary.colorPressed },
    outline: { color: primary.color },
  },
}));
