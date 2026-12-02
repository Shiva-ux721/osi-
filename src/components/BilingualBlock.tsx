import React from 'react';
import { BilingualText, LanguageMode } from '../types/osi';

interface BilingualBlockProps {
  text: BilingualText;
  language: LanguageMode;
  className?: string;
  hiClassName?: string;
}

export const BilingualBlock: React.FC<BilingualBlockProps> = ({
  text,
  language,
  className = 'text-sm leading-relaxed text-slate-700 dark:text-slate-300',
  hiClassName = 'text-sm leading-relaxed text-slate-600 dark:text-slate-400 mt-1.5',
}) => {
  if (language === 'en') {
    return <p className={className}>{text.en}</p>;
  }
  if (language === 'hi') {
    return <p className={className}>{text.hi}</p>;
  }
  return (
    <div>
      <p className={className}>{text.en}</p>
      <p className={hiClassName}>{text.hi}</p>
    </div>
  );
};

export function pickText(text: BilingualText, language: LanguageMode): string {
  if (language === 'hi') return text.hi;
  if (language === 'en') return text.en;
  return `${text.en} — ${text.hi}`;
}
