import type { Metadata } from 'next';
import Studio from '@/components/Studio';
export const metadata:Metadata={title:"Website Demos",description:"Eighteen fictional Japanese/English website demos for local businesses.",alternates:{canonical:'/local-business/demos/'}};
export default function Page(){return <Studio route="demos"/>}
