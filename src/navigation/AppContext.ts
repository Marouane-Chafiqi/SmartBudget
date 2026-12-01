import { createContext } from 'react';

export const AppContext = createContext({
  dark: false,
  setDark: (_v: boolean) => {},
  setCurrencyCode: (_c: string) => {},
});
