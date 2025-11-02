'use client';

import { useEffect } from 'react';

import { useFont } from '@/hooks/use-font';

interface FontWrapperProps {
  children: React.ReactNode;
}

export function FontWrapper({ children }: FontWrapperProps) {
  const { font } = useFont();

  useEffect(() => {
    const root = document.documentElement;
    
    // 清除之前的字体类
    root.classList.remove('font-merriweather', 'font-inter', 'font-georgia', 'font-system');
    
    // 添加当前字体类
    root.classList.add(`font-${font}`);
  }, [font]);

  return <>{children}</>;
}