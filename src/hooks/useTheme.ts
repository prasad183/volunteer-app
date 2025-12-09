/**
 * Custom hook for theme management
 */
import { useState, useEffect, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import storage from '../utils/storage';

export const useTheme = () => {
  const systemTheme = useColorScheme();
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [activeTheme, setActiveTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Load saved theme preference
    const loadTheme = async () => {
      const savedTheme = await storage.getItem<'light' | 'dark' | 'system'>('theme');
      if (savedTheme) {
        setTheme(savedTheme);
      }
    };
    loadTheme();
  }, []);

  useEffect(() => {
    // Set active theme based on preference
    if (theme === 'system') {
      setActiveTheme(systemTheme === 'dark' ? 'dark' : 'light');
    } else {
      setActiveTheme(theme);
    }
  }, [theme, systemTheme]);

  const setThemePreference = useCallback(async (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    await storage.setItem('theme', newTheme);
  }, []);

  return {
    theme,
    activeTheme,
    setTheme: setThemePreference,
    isDark: activeTheme === 'dark',
  };
};

