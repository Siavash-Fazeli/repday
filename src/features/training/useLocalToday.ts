import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { todayKey } from '@/utils/date';

export function useLocalToday() {
  const [today, setToday] = useState(todayKey);
  useFocusEffect(useCallback(() => { setToday(todayKey()); }, []));
  useEffect(() => {
    const update = () => setToday(todayKey());
    const timer = setInterval(update, 30_000);
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') update(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);
  return today;
}
