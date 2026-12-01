import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

// Recharge les données à chaque fois que l'écran reprend le focus.
export function useLoad<T>(fn: () => Promise<T>, deps: any[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [tick, setTick] = useState(0);
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      fn().then(d => alive && setData(d)).catch(e => console.warn(e));
      return () => { alive = false; };
    }, [...deps, tick])
  );
  return [data, () => setTick(t => t + 1)] as const;
}
