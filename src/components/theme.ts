import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

export const INCOME_COLOR = '#2E7D5B';
export const EXPENSE_COLOR = '#C4553B';

export const lightTheme = {
  ...MD3LightTheme,
  colors: { ...MD3LightTheme.colors, primary: '#2E6B57', background: '#F5F6F3', surface: '#FFFFFF' },
};
export const darkTheme = {
  ...MD3DarkTheme,
  colors: { ...MD3DarkTheme.colors, primary: '#7CC5A8', background: '#141916', surface: '#1E2521' },
};
