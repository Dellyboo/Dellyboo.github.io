import type { Metadata, Viewport } from 'next';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './globals.css';
import './classic.css';
import './theme.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://dellyboo.github.io'),
  title: { default: 'Mugisha Dear Duvet | Software Engineer & AIoT Developer', template: '%s | Mugisha Dear Duvet' },
  description: 'Software engineer and AIoT researcher based in Kobe, Japan. Explore BOXA Ride, clean-energy IoT research, web applications and digital product development.',
  applicationName: 'Dellyboo Portfolio',
  alternates: { canonical: '/' },
  openGraph: { type:'website', url:'/', siteName:'Dellyboo', title:'Mugisha Dear Duvet | Software Engineer & AIoT Developer', description:'Building reliable digital products for real-world challenges.', images: [{url:'/assets/avatar.webp',width:1024,height:1024,alt:'Mugisha Dear Duvet'}] },
  twitter: { card:'summary', title:'Mugisha Dear Duvet | Software Engineer', images:['/assets/avatar.webp'] },
  icons: { icon:'/favicon.svg?v=3' },
  robots: { index:true, follow:true }
};
export const viewport: Viewport = { width:'device-width', initialScale:1, themeColor:'#081322' };
export default function RootLayout({children}: Readonly<{children:React.ReactNode}>) {
  return <html lang="en" data-theme="dark" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:"try{var light=document.cookie.split(';').some(function(c){return c.trim()==='portfolio_theme=light'});document.documentElement.dataset.theme=light?'light':'dark';var m=document.querySelector('meta[name=theme-color]');if(m)m.content=light?'#f5f9f8':'#0a1424'}catch(e){}"}}/></head><body>{children}</body></html>;
}
