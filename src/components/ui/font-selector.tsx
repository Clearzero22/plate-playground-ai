'use client';

import * as React from 'react';
import { TypeIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export type FontFamily = 'merriweather' | 'inter' | 'georgia' | 'system';

interface FontOption {
  value: FontFamily;
  label: string;
  description: string;
  preview: string;
}

const fontOptions: FontOption[] = [
  {
    value: 'merriweather',
    label: 'Merriweather',
    description: '现代衬线字体，适合阅读',
    preview: 'Aa',
  },
  {
    value: 'inter',
    label: 'Inter',
    description: '现代无衬线字体，数字界面专用',
    preview: 'Aa',
  },
  {
    value: 'georgia',
    label: 'Georgia',
    description: '经典衬线字体，系统内置',
    preview: 'Aa',
  },
  {
    value: 'system',
    label: 'System',
    description: '系统默认字体',
    preview: 'Aa',
  },
];

interface FontSelectorProps {
  value: FontFamily;
  onChange: (font: FontFamily) => void;
}

export function FontSelector({ value, onChange }: FontSelectorProps) {
  const currentFont = fontOptions.find((option) => option.value === value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          <TypeIcon className="h-4 w-4" />
          <span className="hidden md:inline ml-2">
            {currentFont?.label || 'Font'}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <div className="px-2 py-1.5">
          <div className="text-sm font-medium text-muted-foreground">
            字体选择
          </div>
        </div>
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {fontOptions.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              className="flex flex-col items-start py-3"
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center space-x-2">
                  <span
                    className={`font-preview ${
                      option.value === 'merriweather'
                        ? 'font-serif'
                        : option.value === 'inter'
                        ? 'font-sans'
                        : option.value === 'georgia'
                        ? 'font-serif'
                        : 'font-sans'
                    }`}
                    style={
                      option.value === 'merriweather'
                        ? { fontFamily: 'Merriweather, Georgia, serif' }
                        : option.value === 'inter'
                        ? { fontFamily: 'Inter, ui-sans-serif, sans-serif' }
                        : option.value === 'georgia'
                        ? { fontFamily: 'Georgia, serif' }
                        : {}
                    }
                  >
                    {option.preview}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </div>
                </div>
              </div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}