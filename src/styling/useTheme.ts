import { useMemo } from 'react';
import { Appearance, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { darkColors, lightColors, type Colors } from './theme';

export type ThemePreference = 'light' | 'dark' | 'system';

// Tells the phone itself which look we want, so system pieces (the keyboard,
// pop-up dialogs) match. 'unspecified' means "go back to following the phone".
const applyToDevice = (preference: ThemePreference) => {
  try {
    Appearance.setColorScheme(preference === 'system' ? 'unspecified' : preference);
  } catch {
    // Not supported on this platform: the app still themes itself, so carry on.
  }
};

type ThemeStore = {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

// Remembers the choice on the device (separate from the profile, so it is
// light/dark/system the moment the app opens).
export const useThemePreference = create<ThemeStore>()(
  persist(
    (set) => ({
      preference: 'system',
      setPreference: (preference) => {
        applyToDevice(preference);
        set({ preference });
      },
    }),
    {
      name: 'theme-preference',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      // once the saved choice is loaded, hand it to the phone too
      onRehydrateStorage: () => (state) => {
        if (state) applyToDevice(state.preference);
      },
    },
  ),
);

// The one hook the rest of the app uses to ask "what do things look like right now?"
export function useTheme() {
  const preference = useThemePreference((state) => state.preference);
  const setPreference = useThemePreference((state) => state.setPreference);
  const systemScheme = useColorScheme(); // re-renders us when the phone switches

  const scheme: 'light' | 'dark' =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;

  return {
    colors: scheme === 'dark' ? darkColors : lightColors,
    scheme,
    isDark: scheme === 'dark',
    preference,
    setPreference,
  };
}

// For files that build their styles from colors:
//   const makeStyles = (colors: Colors) => StyleSheet.create({ ... });
//   const styles = useThemedStyles(makeStyles);   // inside the component
// The styles are rebuilt only when light/dark actually changes.
export function useThemedStyles<T>(makeStyles: (colors: Colors) => T): T {
  const { colors } = useTheme();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- makeStyles lives at module level and never changes
  return useMemo(() => makeStyles(colors), [colors]);
}
