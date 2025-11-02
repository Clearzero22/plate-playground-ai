'use client';

import { createContext, useContext, useEffect, useState } from 'react';

import { FontFamily } from '@/components/ui/font-selector';

type FontContextType = {
  font: FontFamily;
  setFont: (font: FontFamily) => void;
};

const FontContext = createContext<FontContextType | undefined>(undefined);

const STORAGE_KEY = 'plate-editor-font';

const defaultFont: FontFamily = 'merriweather';

export function FontProvider({ children }: { children: React.ReactNode }) {
  const [font, setFontState] = useState<FontFamily>(defaultFont);

  // 从 localStorage 读取保存的字体设置
  useEffect(() => {
    try {
      const savedFont = localStorage.getItem(STORAGE_KEY);
      if (savedFont && isValidFont(savedFont)) {
        setFontState(savedFont as FontFamily);
      }
    } catch (error) {
      console.warn('Failed to load font preference:', error);
    }
  }, []);

  const setFont = (newFont: FontFamily) => {
    setFontState(newFont);
    try {
      localStorage.setItem(STORAGE_KEY, newFont);
    } catch (error) {
      console.warn('Failed to save font preference:', error);
    }
  };

  return (
    <FontContext.Provider value={{ font, setFont }}>
      {children}
    </FontContext.Provider>
  );
}

export function useFont() {
  const context = useContext(FontContext);
  if (context === undefined) {
    throw new Error('useFont must be used within a FontProvider');
  }
  return context;
}

function isValidFont(value: string): value is FontFamily {
  return ['merriweather', 'inter', 'georgia', 'system'].includes(value);
}