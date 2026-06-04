import { MD3LightTheme } from "react-native-paper";
import colors from "./colors";

export const paperTheme = {
  ...MD3LightTheme,
  dark: false,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    secondaryContainer: colors.primary,
    onSecondaryContainer: colors.textPrimary,
    onSurface: colors.textPrimary,
    outline: colors.border,
    surfaceVariant: colors.progressTrack,
    background: colors.background,
    surface: colors.white,
  },
};

