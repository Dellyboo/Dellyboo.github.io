import { createClient } from '@supabase/supabase-js';
import type { Lang } from './content';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './supabase-public';
import { EMAILJS_PUBLIC_KEY, EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID } from './email-public';

export type Hobby = {id:string;title:string;description:string;image_url:string|null;icon:string;sort_order:number};
export type Inquiry = {request_id:string;name:string;email:string;topic:string;message:string;locale:Lang};
export type AnalyticsEvent = 'page_view'|'project_open'|'contact_submit'|'studio_open';
const configured = Boolean(SUPABASE_URL.startsWith('https://') && SUPABASE_PUBLISHABLE_KEY.startsWith('sb_publishable_'));
async function timedFetch(input:RequestInfo|URL,init?:RequestInit) {
  const controller=new AbortController();
  const abort=()=>controller.abort();
  if(init?.signal?.aborted)abort();
  init?.signal?.addEventListener('abort',abort,{once:true});
  const timer=setTimeout(abort,12000);
  try{return await fetch(input,{...init,signal:controller.signal});}
  finally{clearTimeout(timer);init?.signal?.removeEventListener('abort',abort);}
}
const supabase = configured ? createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:timedFetch}}) : null;

export async function loadHobbies(signal:AbortSignal):Promise<Hobby[]>{
  if(!supabase)return [];
  const {data,error}=await supabase.from('portfolio_hobbies').select('id,title,description,image_url,icon,sort_order').eq('published',true).order('sort_order',{ascending:true}).limit(24).abortSignal(signal);
  if(error)throw error;
  return (data??[]) as Hobby[];
}

export async function recordEvent(event: AnalyticsEvent,lang: Lang){
  if(!supabase)return;
  try{await supabase.from('portfolio_analytics_intake').insert({event_name:event,locale:lang});}catch{/* Optional analytics never interrupts use. */}
}

export function validateInquiry(name:string,email:string,message:string){
  return name.trim().length>=2&&name.trim().length<=100&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())&&email.length<=254&&message.trim().length>=10&&message.trim().length<=3000;
}

async function notifyByEmail(inquiry:Inquiry) {
  if(!EMAILJS_PUBLIC_KEY||!EMAILJS_SERVICE_ID||!EMAILJS_TEMPLATE_ID||[EMAILJS_PUBLIC_KEY,EMAILJS_SERVICE_ID,EMAILJS_TEMPLATE_ID].some(x=>x.includes('REPLACE_ME')))return false;
  const subject='Portfolio inquiry from '+inquiry.name+': '+inquiry.message.replace(/\s+/g,' ').slice(0,65);
  const {default:emailjs}=await import('@emailjs/browser');
  await emailjs.send(EMAILJS_SERVICE_ID,EMAILJS_TEMPLATE_ID,{from_name:inquiry.name,from_email:inquiry.email,subject,message:inquiry.message},{publicKey:EMAILJS_PUBLIC_KEY});
  return true;
}

export async function submitInquiry(inquiry: Inquiry):Promise<{stored:boolean;emailed:boolean}>{
  let stored=false;
  let duplicate=false;
  if(supabase){
    try{
      const {error}=await supabase.from('portfolio_messages').insert(inquiry);
      // A duplicate request ID means the same previously retried submission was already received.
      if(!error||error.code==='23505'){stored=true;duplicate=error?.code==='23505';}
    }catch{/* Email remains an alternative. */}
  }
  let emailed=false;
  // A message already safely stored is considered received even if notification fails.
  try{if(!duplicate)emailed=await notifyByEmail(inquiry);}catch{/* Don't report email success if provider failed. */}
  return {stored,emailed};
}
