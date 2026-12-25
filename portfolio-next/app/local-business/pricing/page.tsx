import type { Metadata } from 'next';
import Studio from '@/components/Studio';
export const metadata:Metadata={title:"Website Pricing",description:"Starting packages and scope for local businesses.",alternates:{canonical:'/local-business/pricing/'}};
export default function Page(){return <Studio route="pricing"/>}
