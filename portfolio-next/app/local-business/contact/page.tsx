import type { Metadata } from 'next';
import Studio from '@/components/Studio';
export const metadata:Metadata={title:"Studio Inquiry",description:"Prepare a local website project inquiry.",alternates:{canonical:'/local-business/contact/'}};
export default function Page(){return <Studio route="contact"/>}
