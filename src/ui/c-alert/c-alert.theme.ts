import { darken } from '../color/color.models';
import { defineTheme } from '../theme/theme.models';

import WarningIcon from '~icons/mdi/alert-circle-outline';
import ErrorIcon from '~icons/mdi/close-circle-outline';

export const useTheme = defineTheme(({ warning, error }, dark) => ({
  warning: {
    backgroundColor: warning.colorFaded,
    borderColor: warning.color,
    textColor: dark ? warning.color : darken(warning.color, 40),
    icon: WarningIcon,
  },
  error: {
    backgroundColor: error.colorFaded,
    borderColor: error.color,
    textColor: dark ? error.color : darken(error.color, 40),
    icon: ErrorIcon,
  },
}));
