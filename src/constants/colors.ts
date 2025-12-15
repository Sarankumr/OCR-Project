export const Colors = {
  // Primary Colors
  primary: '#024f71',
  primaryLight: '#4DA3FF',
  primaryDark: '#0056CC',

  // Secondary Colors
  secondary: '#5856D6',
  secondaryLight: '#8987E8',
  secondaryDark: '#3F3EA3',

  // Neutral Colors
  white: '#FFFFFF',
  black: '#000000',

  // Gray Scale
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',

  // Status Colors
  success: '#34C759',
  successLight: '#66D487',
  successDark: '#248A3D',

  warning: '#FF9500',
  warningLight: '#FFB340',
  warningDark: '#CC7700',

  error: '#FF3B30',
  errorLight: '#FF6B60',
  errorDark: '#CC2E26',

  info: '#5AC8FA',
  infoLight: '#7DD3FB',
  infoDark: '#48A0C8',

  backgroundPrimary: '#FFFFFF',
  backgroundSecondary: '#F8F9FA',
  backgroundTertiary: '#F1F3F4',

  textPrimary: '#212121',
  textSecondary: '#757575',
  textTertiary: '#9E9E9E',
  textInverse: '#FFFFFF',

  borderPrimary: '#E0E0E0',
  borderSecondary: '#BDBDBD',
  borderLight: '#F0F0F0',

  overlayLight: 'rgba(0, 0, 0, 0.1)',
  overlayMedium: 'rgba(0, 0, 0, 0.3)',
  overlayDark: 'rgba(0, 0, 0, 0.5)',
  overlayHeavy: 'rgba(0, 0, 0, 0.7)',

  cameraOverlay: 'rgba(0, 0, 0, 0.4)',
  captureButton: '#FF3B30',
  scanOutline: '#34C759',
  documentBackground: '#FFFFFF',

  transparent: 'transparent',

  // Additional Colors
  link: '#007AFF',
  highlight: '#FFCC00',
} as const;

// Theme variations
export const LIGHT_THEME = {
  ...Colors,
  background: Colors.backgroundPrimary,
  surface: Colors.white,
  text: Colors.textPrimary,
  subtitle: Colors.textSecondary,
  placeholder: Colors.textTertiary,
  border: Colors.borderPrimary,
};

export const DARK_THEME = {
  ...Colors,
  background: Colors.gray900,
  surface: Colors.gray800,
  text: Colors.white,
  subtitle: Colors.gray300,
  placeholder: Colors.gray500,
  border: Colors.gray700,

  // Override specific colors for dark theme
  backgroundPrimary: Colors.gray900,
  backgroundSecondary: Colors.gray800,
  backgroundTertiary: Colors.gray700,
  textPrimary: Colors.white,
  textSecondary: Colors.gray300,
  textTertiary: Colors.gray500,
};

// Helper functions
export const getColorWithOpacity = (color: string, opacity: number): string => {
  // Convert hex to rgba
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

export const isLightColor = (color: string): boolean => {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5;
};

// Export default colors
export default Colors;