'use client';
import { useEffect, useState } from 'react';
import { getTheme, setPreference, THEME_COOKIE } from '@/lib/privacy';
import type { Lang } from '@/lib/content';

const labels: Record<Lang, [string,string]> = {
  en: ['Switch to light theme','Switch to dark theme'],
  fr: ['Activer le thème clair','Activer le thème sombre'],
  ja: ['ライトテーマに切り替える','ダークテーマに切り替える'],
  sw: ['Badili kwenda mandhari angavu','Badili kwenda mandhari meusi'],
  rn: ['Hindura ishusho ibe y’umurango','Hindura ishusho ibe y’ijoro']
};

export function ThemeToggle({lang='en'}:{lang?:Lang}) {
  const [theme,setTheme]=useState<'light'|'dark'>('dark');
  useEffect(()=>{setTheme(getTheme(document.cookie));},[]);
  const toggle=()=>{
    const next=document.documentElement.dataset.theme==='light'?'dark':'light';
    document.documentElement.dataset.theme=next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',next==='light'?'#f5f9f8':'#0a1424');
    setPreference(THEME_COOKIE,next);
    setTheme(next);
  };
  const label=labels[lang][theme==='light'?1:0];
  return <button className="theme-toggle" type="button" aria-label={label} title={label} onClick={toggle}>
    <i className="bi bi-sun theme-sun" aria-hidden="true"/><i className="bi bi-moon-stars theme-moon" aria-hidden="true"/>
  </button>;
}
