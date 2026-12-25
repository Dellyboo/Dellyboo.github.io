import type { Metadata } from 'next';
import Studio from '@/components/Studio';
export const metadata:Metadata={title:'Local Web Studio',description:'Eighteen fictional bilingual, responsive website concepts for local businesses.',alternates:{canonical:'/local-business/'}};
export default function Page(){return <Studio/>}
