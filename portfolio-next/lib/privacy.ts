import type { Lang } from './content';
export type Consent = 'essential' | 'analytics';
export const CONSENT_COOKIE = 'portfolio_consent_v2';
export const THEME_COOKIE = 'portfolio_theme';
export const LANG_COOKIE = 'portfolio_language';
export function parseCookie(cookie: string,key: string): string|null {
  const entry = cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(key+'='));
  if (!entry) return null;
  try{return decodeURIComponent(entry.slice(key.length+1));}catch{return null;}
}
export function parseConsent(cookie:string):Consent|null{
  const c=parseCookie(cookie,CONSENT_COOKIE);
  return c==='essential'||c==='analytics'?c:null;
}
export function getLang(cookie:string):Lang{
  const c=parseCookie(cookie,LANG_COOKIE);
  return c==='fr'||c==='ja'||c==='sw'||c==='rn'?c:'en';
}
export function getTheme(cookie:string):'light'|'dark'{
  return parseCookie(cookie,THEME_COOKIE)==='light'?'light':'dark';
}
export function setPreference(key:string,value:string){
  document.cookie=key+'='+encodeURIComponent(value)+'; Max-Age=15552000; Path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
}
