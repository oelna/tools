import { defineTheme } from '../theme/theme.models';

const sizes = {
  small: {
    height: '28px',
    fontSize: '12px',
  },
  medium: {
    height: '34px',
    fontSize: '14px',
  },
  large: {
    height: '40px',
    fontSize: '16px',
  },
};

export const useTheme = defineTheme(({ field, primary }, dark) => ({
  ...field,
  sizes,
  dropdownShadow: dark ? 'rgba(0, 0, 0, 0.2) 0px 8px 24px' : 'rgba(149, 157, 165, 0.2) 0px 8px 24px',
  option: {
    hover: { backgroundColor: field.hover },
    active: { textColor: primary.color },
  },
}));
