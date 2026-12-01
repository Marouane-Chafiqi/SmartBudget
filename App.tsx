import React, { useEffect, useState } from 'react';
import { PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { getDb, getSetting, setSetting } from './src/database/db';
import { setCurrency } from './src/utils/money';
import { askNotificationPermission } from './src/services/budgetService';
import { lightTheme, darkTheme } from './src/components/theme';
import { AppContext } from './src/navigation/AppContext';
import Navigation from './src/navigation/Navigation';

export default function App() {
  const [ready, setReady] = useState(false);
  const [dark, setDarkState] = useState(false);
  const [, force] = useState(0);

  useEffect(() => {
    (async () => {
      await getDb();
      setDarkState((await getSetting('dark', '0')) === '1');
      setCurrency(await getSetting('currency', 'MAD'));
      await askNotificationPermission();
      setReady(true);
    })();
  }, []);

  const ctx = {
    dark,
    setDark: (v: boolean) => { setDarkState(v); setSetting('dark', v ? '1' : '0'); },
    setCurrencyCode: (c: string) => { setCurrency(c); setSetting('currency', c || 'MAD'); force(n => n + 1); },
  };

  if (!ready) return null;
  return (
    <AppContext.Provider value={ctx}>
      <PaperProvider theme={dark ? darkTheme : lightTheme}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Navigation dark={dark} />
      </PaperProvider>
    </AppContext.Provider>
  );
}
