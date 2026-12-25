'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent, MouseEvent as ReactMouseEvent } from 'react';
import Image from 'next/image';
import { projects, skills, experience, fallbackHobbies, languages, languageNames, languageFlags, EMAIL, GITHUB, LINKEDIN } from '@/lib/content';
import type { Lang, Project } from '@/lib/content';
import { t } from '@/lib/i18n';
import { CONSENT_COOKIE, LANG_COOKIE, getLang, parseConsent, setPreference } from '@/lib/privacy';
import type { Consent } from '@/lib/privacy';
import { loadHobbies, recordEvent, submitInquiry, validateInquiry } from '@/lib/db';
import type { AnalyticsEvent, Hobby, Inquiry } from '@/lib/db';

const sections=['home','projects','about','skills','services','experience','hobbies','contact'];
const serviceKeys=['web','mobile','aiot','db','automation','design'] as const;
const serviceMarks=['⌘','▣','⚡','◫','↻','✳'];
const topicKeys=['web','mobile','aiot','database','research','other'] as const;
const categories=['all','Mobility','AIoT','AI','Web'] as const;

function SectionHeading({kicker,title,subtitle}: {kicker?:string;title:string;subtitle?:string}){
  return <div className="section-heading">{kicker&&<p className="section-kicker">{kicker}</p>}<h2>{title}</h2>{subtitle&&<p className="section-intro">{subtitle}</p>}</div>;
}
function ProjectCover({project}:{project:Project}){
  return <div className={`project-cover cover-${project.color} cover-${project.id}`} aria-hidden="true">
    <div className="cover-grid"/>
    <div className="cover-caption"><span>{project.category}</span><strong>{project.name}</strong></div>
    {project.id==='boxa'?<div className="mobility-visual"><div className="map-orbit orbit-a"/><div className="map-orbit orbit-b"/><div className="map-route route-a"/><div className="map-route route-b"/><div className="map-point point-a"/><div className="map-point point-b"/><div className="map-pin"><span>B</span></div><div className="map-chip">BOXA Ride</div></div>:project.id==='smartgas'?<div className="gas-visual"><div className="gas-device"><span>SMARTGAS</span><div className="gas-display"><span>IoT</span><strong>PAYG</strong><i/></div><div className="gas-leds"><i/><i/><i/></div></div><div className="gas-cylinder"><div className="gas-valve"/><div className="gas-body"/><div className="gas-foot"/></div></div>:<div className="cover-symbol"><span>{project.mark}</span><div className="symbol-lines"><i/><i/><i/></div></div>}
    <div className="cover-bottom"><span>{project.stack.slice(0,3).join(' · ')}</span><span>↗</span></div>
  </div>;
}
function Modal({open,onClose,children,label,closeLabel}: {open:boolean;onClose:()=>void;children:React.ReactNode;label:string;closeLabel:string}){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const d=ref.current;if(!d)return;if(open&&!d.open)d.showModal();else if(!open&&d.open)d.close();},[open]);
  return <dialog ref={ref} className="dialog" aria-label={label} onClose={onClose} onClick={(e)=>{if(e.target===e.currentTarget)onClose();}}>
    <div className="dialog-inner"><button className="icon-button dialog-close" aria-label={closeLabel} onClick={onClose}>×</button>{children}</div>
  </dialog>;
}

export default function Portfolio(){
  const [lang,setLang]=useState<Lang>('en');
  const [chatLang,setChatLang]=useState<Lang>('en');
  const [consent,setConsent]=useState<Consent|null>(null);
  const [cookieOpen,setCookieOpen]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const [active,setActive]=useState('home');
  const [filter,setFilter]=useState<typeof categories[number]>('all');
  const [selected,setSelected]=useState<Project|null>(null);
  const [hobby,setHobby]=useState<Hobby|null>(null);
  const [hobbies,setHobbies]=useState<Hobby[]>(fallbackHobbies);
  const [ready,setReady]=useState(false);
  const pageTracked=useRef(false);
  const navButton=useRef<HTMLButtonElement>(null);

  const tr=(key:string)=>t(lang,key);
  useEffect(()=>{
    const saved=getLang(document.cookie);
    setLang(saved);setChatLang(saved);
    const choice=parseConsent(document.cookie);
    setConsent(choice);setCookieOpen(choice===null);setReady(true);
  },[]);
  useEffect(()=>{document.documentElement.lang=lang;},[lang]);
  useEffect(()=>{
    if(ready&&consent==='analytics'&&!pageTracked.current){pageTracked.current=true;void recordEvent('page_view',lang);}
  },[ready,consent,lang]);
  useEffect(()=>{
    const controller=new AbortController();
    loadHobbies(controller.signal).then(data=>{if(data.length)setHobbies(data);}).catch(()=>{});
    return ()=>controller.abort();
  },[]);
  useEffect(()=>{
    const observer=new IntersectionObserver((entries)=>{
      const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio);
      if(visible[0])setActive(visible[0].target.id);
    },{rootMargin:'-15% 0px -55% 0px',threshold:0});
    for(const section of sections){const el=document.getElementById(section);if(el)observer.observe(el);}
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    const handler=(e:KeyboardEvent)=>{if(e.key==='Escape'&&mobileOpen){setMobileOpen(false);navButton.current?.focus();}};
    document.addEventListener('keydown',handler);return()=>document.removeEventListener('keydown',handler);
  },[mobileOpen]);

  function chooseLanguage(l:Lang){setLang(l);setChatLang(l);setPreference(LANG_COOKIE,l);}
  function chooseConsent(choice:Consent){setPreference(CONSENT_COOKIE,choice);setConsent(choice);setCookieOpen(false);}
  function track(event:AnalyticsEvent){if(consent==='analytics')void recordEvent(event,lang);}
  function openProject(p:Project){setSelected(p);track('project_open');}
  const filtered=projects.filter(p=>filter==='all'||p.category===filter);
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header">
      <div className="header-inner">
        <a href="#home" className="brand" aria-label="Dellyboo home" onClick={()=>setMobileOpen(false)}><span className="brand-mark">D</span><span>dellyboo<span className="accent">.</span></span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {['home','projects','about','skills','experience','contact'].map(id=><a key={id} href={'#'+id} className={active===id?'active':''} aria-current={active===id?'location':undefined} onClick={()=>setActive(id)}>{tr('nav.'+(id==='projects'?'work':id))}</a>)}
        </nav>
        <div className="header-actions">
          <label className="language-control"><span className="flag" aria-hidden="true">{languageFlags[lang]}</span><span className="sr-only">{tr('language')}</span><select value={lang} onChange={e=>chooseLanguage(e.target.value as Lang)} aria-label={tr('language')}>{languages.map(l=><option value={l} key={l}>{l.toUpperCase()} – {languageNames[l]}</option>)}</select></label>
          <a className="button header-cta" href="#contact">{tr('nav.contactMe')}</a>
          <button ref={navButton} className="icon-button menu-button" type="button" aria-label={tr('nav.menu')} aria-controls="mobile-navigation" aria-expanded={mobileOpen} onClick={()=>setMobileOpen(v=>!v)}>{mobileOpen?'×':'☰'}</button>
        </div>
      </div>
      <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation" hidden={!mobileOpen}>
        {sections.map(id=><a key={id} href={'#'+id} onClick={()=>{setMobileOpen(false);setActive(id);}} aria-current={active===id?'location':undefined}>{tr('nav.'+(id==='projects'?'work':id))}</a>)}
      </nav>
    </header>
    <main id="main-content">
      <section id="home" className="hero section" aria-labelledby="hero-title">
        <div className="hero-aura"/>
        <div className="container hero-grid">
          <div className="hero-content">
            <p className="hero-kicker"><span className="status-dot"/>{tr('hero.kicker')}</p>
            <p className="hero-name">{tr('hero.intro')}</p>
            <h1 id="hero-title">{tr('hero.headline')}</h1>
            <p className="hero-description">{tr('hero.body')}</p>
            <div className="hero-buttons"><a className="button primary" href="#projects">{tr('hero.cta1')}<span aria-hidden="true">↘</span></a><a className="button secondary" href="#contact">{tr('hero.cta2')}</a></div>
            <div className="hero-socials"><a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href={'mailto:'+EMAIL}>Email</a></div>
          </div>
          <div className="hero-photo-wrap">
            <div className="photo-accent"/>
            <div className="photo-frame">
              <Image src="/assets/avatar.webp" alt="Portrait of Mugisha Dear Duvet" width={1024} height={1024} priority className="hero-photo"/>
              <div className="photo-label"><div><span>SOFTWARE ENGINEER</span><strong>Mugisha Dear Duvet</strong></div><span className="photo-name-mark">D.</span></div>
            </div>
            <div className="location-chip"><span className="status-dot"/>{tr('hero.status')}</div>
          </div>
        </div>
        <div className="container hero-meta" aria-label="Professional focus">
          <div><span className="meta-icon">◎</span><span>{tr('hero.degree')}</span></div>
          <div><span className="meta-icon">⌁</span><span>{tr('hero.origin')}</span></div>
          <div><span className="meta-icon">⌘</span><span>{tr('hero.focus')}</span></div>
        </div>
      </section>
      <section id="projects" className="section work-section">
        <div className="container">
          <SectionHeading kicker={tr('work.eyebrow')} title={tr('work.title')} subtitle={tr('work.subtitle')}/>
          <div className="tabs" role="group" aria-label="Filter projects">
            {categories.map(c=><button key={c} type="button" className={filter===c?'tab active':'tab'} aria-pressed={filter===c} onClick={()=>setFilter(c)}>{c==='all'?tr('work.all'):c}</button>)}
          </div>
          <div className="work-grid">
            {filtered.map(p=><article className={'project-card'+(p.featured?' featured':'')} key={p.id}>
              <button className="cover-button" aria-label={p.name+': '+tr('work.details')} onClick={()=>openProject(p)}><ProjectCover project={p}/></button>
              <div className="project-content">
                <div className="project-topline"><span className={'project-status status-'+p.color}>{tr('work.status.'+p.id)}</span><span>{p.category}</span></div>
                <h3>{p.name}</h3><p>{tr('work.desc.'+p.id)}</p>
                <ul className="tag-list">{p.stack.map(s=><li key={s}>{s}</li>)}</ul>
                <div className="project-actions"><button className="text-link" onClick={()=>openProject(p)}>{tr('work.details')} <span aria-hidden="true">↗</span></button>{p.href&&<a className="text-link secondary-link" href={p.href} {...(p.href.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer'}:{})} onClick={()=>p.id==='studio'&&track('studio_open')}>{tr(p.id==='studio'?'work.demos':p.link==='View source'?'work.source':'work.website')}</a>}</div>
              </div>
            </article>)}
          </div>
        </div>
      </section>
      <section id="about" className="section about-section">
        <div className="container about-grid">
          <div><SectionHeading kicker={tr('nav.about')} title={tr('about.title')}/><p className="about-copy">{tr('about.p1')}</p><p className="about-copy">{tr('about.p2')}</p><a className="button secondary" href="#experience">{tr('nav.experience')} <span aria-hidden="true">↘</span></a></div>
          <div className="profile-panel">
            <div className="profile-heading"><span className="brand-mark">D</span><div><strong>Mugisha Dear Duvet</strong><span>Software Engineer / AIoT</span></div></div>
            <dl><div><dt>{tr('about.base')}</dt><dd>Kobe, Hyogo, Japan</dd></div><div><dt>{tr('about.education')}</dt><dd>Kobe Institute of Computing · Master’s<br/> Gujarat Technological University · B.E.</dd></div><div><dt>{tr('about.interests')}</dt><dd>AIoT, Mobility, Digital inclusion</dd></div><div><dt>{tr('language')}</dt><dd>English · Français · Ikirundi · 日本語 (basic)</dd></div></dl>
          </div>
        </div>
      </section>
      <section id="skills" className="section">
        <div className="container"><SectionHeading kicker={tr('nav.skills')} title={tr('skills.title')} subtitle={tr('skills.subtitle')}/><div className="skills-grid">{skills.map((s,i)=><article className="skill-card" key={s.label}><div className="skill-mark" aria-hidden="true">{['◈','⌘','◫','▣','⚡','✳'][i]}</div><h3>{tr('skills.'+s.label)}</h3><ul className="tag-list">{s.tools.map(tool=><li key={tool}>{tool}</li>)}</ul></article>)}</div></div>
      </section>
      <section id="services" className="section services-section">
        <div className="container"><SectionHeading kicker={tr('nav.services')} title={tr('services.title')}/><div className="service-grid">{serviceKeys.map((k,i)=><article className="service-card" key={k}><span className="service-mark" aria-hidden="true">{serviceMarks[i]}</span><div><h3>{tr('services.'+k)}</h3><p>{tr('services.'+k+'.desc')}</p></div></article>)}</div></div>
      </section>
      <section id="experience" className="section">
        <div className="container"><SectionHeading kicker={tr('nav.experience')} title={tr('experience.title')} subtitle={tr('experience.subtitle')}/><div className="timeline">{experience.map((e,i)=><article className="timeline-item" key={e.company}><span className="timeline-node" aria-hidden="true"/><div className="timeline-date">{e.period}</div><div className="timeline-content"><h3>{e.company}</h3><p className="role-title">{e.role}</p><p>{e.desc}</p></div></article>)}</div></div>
      </section>
      <section id="hobbies" className="section hobbies-section">
        <div className="container"><SectionHeading kicker={tr('nav.hobbies')} title={tr('hobbies.title')} subtitle={tr('hobbies.subtitle')}/><div className="hobby-grid">{hobbies.map(h=><button className="hobby-card" key={h.id} onClick={()=>setHobby(h)}>{h.image_url?<span className="hobby-image" style={{backgroundImage:'url('+JSON.stringify(h.image_url)+')'}}/>:<span className="hobby-icon" aria-hidden="true">{h.icon==='camera'?'◉':h.icon==='game'?'▣':h.icon==='globe'?'◎':'✳'}</span>}<span className="hobby-body"><strong>{h.title}</strong><span>{h.description}</span></span><span className="hobby-open" aria-hidden="true">↗</span></button>)}</div></div>
      </section>
      <section id="contact" className="section contact-section">
        <div className="container contact-grid">
          <div><SectionHeading kicker={tr('nav.contact')} title={tr('contact.title')} subtitle={tr('contact.desc')}/><div className="contact-links"><a href={'mailto:'+EMAIL}><span className="contact-icon">✉</span><span>{EMAIL}</span></a><a href={GITHUB} target="_blank" rel="noopener noreferrer"><span className="contact-icon">⌘</span><span>GitHub / Dellyboo</span></a><a href={LINKEDIN} target="_blank" rel="noopener noreferrer"><span className="contact-icon">in</span><span>LinkedIn / Mugisha Dear Duvet</span></a><div><span className="contact-icon">◎</span><span>Kobe, Japan · GMT+9</span></div></div></div>
          <ContactForm lang={lang} onSuccess={()=>track('contact_submit')}/>
        </div>
      </section>
    </main>
    <footer className="site-footer"><div className="container footer-inner"><div><a href="#home" className="brand"><span className="brand-mark">D</span><span>dellyboo<span className="accent">.</span></span></a><p>{tr('footer.caption')}</p><small>© {new Date().getFullYear()} Mugisha Dear Duvet</small></div><div className="footer-links"><a href="/local-business/" onClick={()=>track('studio_open')}>Local Web Studio</a><a href="/privacy/">{tr('cookies.privacy')}</a><button className="text-link" onClick={()=>setCookieOpen(true)}>{tr('cookies.manage')}</button><a href="#home">{tr('footer.top')} ↑</a></div></div></footer>
    <Modal open={selected!==null} onClose={()=>setSelected(null)} label={selected?.name||tr('work.details')} closeLabel={tr('close')}>
      {selected&&<><ProjectCover project={selected}/><div className="detail-content"><p className="section-kicker">{tr('work.status.'+selected.id)}</p><h2>{selected.name}</h2><p>{tr('work.desc.'+selected.id)}</p><h3>{tr('work.contribution')}</h3><ul className="detail-list">{selected.details.map(d=><li key={d}>{d}</li>)}</ul><ul className="tag-list">{selected.stack.map(s=><li key={s}>{s}</li>)}</ul>{selected.href&&<a className="button primary" href={selected.href} {...(selected.href.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer'}:{})}>{tr(selected.id==='studio'?'work.demos':selected.link==='View source'?'work.source':'work.website')}</a>}</div></>}
    </Modal>
    <Modal open={hobby!==null} onClose={()=>setHobby(null)} label={hobby?.title||tr('nav.hobbies')} closeLabel={tr('close')}>{hobby&&<div className="detail-content hobby-detail">{hobby.image_url&&<img src={hobby.image_url} alt={hobby.title} loading="lazy"/>}<h2>{hobby.title}</h2><p>{hobby.description}</p></div>}</Modal>
    {cookieOpen&&ready&&<aside className="cookie-banner" aria-label={tr('cookies.title')}><div className="cookie-copy"><p className="section-kicker">{tr('cookies.title')}</p><p>{tr('cookies.desc')}</p><a href="/privacy/">{tr('cookies.privacy')}</a></div><div className="cookie-actions"><button className="button secondary" onClick={()=>chooseConsent('essential')}>{tr('cookies.essential')}</button><button className="button primary" onClick={()=>chooseConsent('analytics')}>{tr('cookies.accept')}</button></div></aside>}
    <ChatAssistant lang={chatLang} onLang={setChatLang} cookieOpen={cookieOpen}/>
  </>;
}

function ContactForm({lang,onSuccess}:{lang:Lang;onSuccess:()=>void}){
  const tr=(key:string)=>t(lang,key);
  const [name,setName]=useState(''),[email,setEmail]=useState(''),[topic,setTopic]=useState<string>('other'),[message,setMessage]=useState(''),[site,setSite]=useState('');
  const [status,setStatus]=useState<'idle'|'sending'|'saved'|'failed'|'invalid'>('idle');
  const [sendResult,setSendResult]=useState<string>('');
  const submitting=useRef(false);
  const request=useRef<{id:string;signature:string}|null>(null);
  const mailHref='mailto:'+EMAIL+'?subject='+encodeURIComponent('Portfolio inquiry: '+topic)+'&body='+encodeURIComponent(message+'\n\n'+name+' ('+email+')');
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(submitting.current)return;
    if(site){setStatus('failed');return;}
    if(!validateInquiry(name,email,message)){setStatus('invalid');return;}
    const signature=JSON.stringify([name.trim(),email.trim(),topic,message.trim()]);
    if(!request.current||signature!==request.current.signature)request.current={id:crypto.randomUUID(),signature};
    const data:Inquiry={request_id:request.current.id,name:name.trim(),email:email.trim(),topic,message:message.trim(),locale:lang};
    submitting.current=true;setStatus('sending');setSendResult('');
    try{
      const result=await submitInquiry(data);
      if(result.stored||result.emailed){setStatus('saved');setSendResult(result.stored?'stored':'email');setName('');setEmail('');setTopic('other');setMessage('');request.current=null;onSuccess();}
      else setStatus('failed');
    }catch{setStatus('failed');}finally{submitting.current=false;}
  }
  return <form className="contact-form" onSubmit={submit} aria-label={tr('nav.contact')} noValidate>
    <div className="form-row"><label>{tr('contact.form.name')}<input autoComplete="name" required minLength={2} maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder={tr('contact.form.name_ph')}/></label><label>{tr('contact.form.email')}<input autoComplete="email" type="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder={tr('contact.form.email_ph')}/></label></div>
    <label>{tr('contact.topic')}<select value={topic} onChange={e=>setTopic(e.target.value)}>{topicKeys.map(k=><option key={k} value={k}>{tr('contact.topic.'+k)}</option>)}</select></label>
    <label>{tr('contact.form.message')}<textarea required minLength={10} maxLength={3000} rows={6} value={message} onChange={e=>setMessage(e.target.value)} placeholder={tr('contact.form.message_ph')}/></label>
    <div className="form-honeypot" aria-hidden="true"><label>Website<input value={site} onChange={e=>setSite(e.target.value)} tabIndex={-1} autoComplete="off"/></label></div>
    <p className="form-notice">{tr('contact.notice')} <a href="/privacy/">{tr('cookies.privacy')}</a></p>
    <button type="submit" className="button primary submit-button" disabled={status==='sending'}>{status==='sending'?tr('contact.form.sending'):tr('contact.form.submit')}<span aria-hidden="true">↗</span></button>
    {(status==='saved'||status==='failed'||status==='invalid')&&<p className={'form-result '+status} role="status" data-delivery={sendResult}>{tr(status==='saved'?'contact.saved':status==='invalid'?'contact.invalid':'contact.failed')}</p>}
    <div className="email-fallback"><a href={mailHref}>{tr('contact.email')}</a>{status==='failed'&&<small>{tr('contact.emailOnly')}</small>}</div>
  </form>;
}

type SpeechRecognitionLike = {lang:string;interimResults:boolean;onresult:((e:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void)|null;onerror:(()=>void)|null;onend:(()=>void)|null;start:()=>void;stop:()=>void};
type ChatMessage={id:number;role:'assistant'|'visitor';text:string};
const speechLocales:Record<Lang,string>={en:'en-US',fr:'fr-FR',ja:'ja-JP',sw:'sw-KE',rn:'rn-BI'};
function replyFor(text:string,lang:Lang){
  const q=text.toLowerCase(),tr=(k:string)=>t(lang,k);
  if(/contact|email|mail|reach|wasiliana|nyandikira|連絡|メール|coordonn/.test(q))return tr('boxa.intent.contact_cta');
  if(/price|cost|budget|rate|prix|coût|bei|igiciro|料金|いくら/.test(q))return tr('boxa.intent.pricing');
  if(/experience|expérience|経歴|education|学歴|uz[o]?efu|ubumenyi|research|kobe|university|master/.test(q))return 'Kobe Institute of Computing (AIoT) · NeBonga Inc. · KONTEL S.A. · EduNet Foundation · Kobe PR Ambassador. '+tr('chat.more');
  if(/project|projet|miradi|imigambi|実績|プロジェクト|portfolio|boxa|smartgas|github/.test(q))return tr('boxa.intent.projects_intro')+' '+projects.slice(0,5).map(p=>p.name).join(' · ')+'. '+tr('chat.more');
  if(/skill|stack|tech|compétence|ujuzi|ubuhanga|技術|スキル/.test(q))return tr('boxa.intent.skills_intro')+' React, Next.js, React Native, Python, PHP, Supabase, PostgreSQL, ESP32, MicroPython.';
  if(/service|collab|work together|process|kushirikiana|gukorana|協力|仕事/.test(q))return tr('boxa.intent.process')+' '+tr('boxa.intent.contact_cta');
  return tr('boxa.intent.fallback');
}

function ChatAssistant({lang,onLang,cookieOpen}:{lang:Lang;onLang:(l:Lang)=>void;cookieOpen:boolean}){
  const [open,setOpen]=useState(false),[input,setInput]=useState(''),[messages,setMessages]=useState<ChatMessage[]>([]),[voice,setVoice]=useState(false),[listening,setListening]=useState(false),[micAvailable,setMicAvailable]=useState(false),[speakerAvailable,setSpeakerAvailable]=useState(false);
  const nextId=useRef(0),rec=useRef<SpeechRecognitionLike|null>(null),log=useRef<HTMLDivElement>(null),textInput=useRef<HTMLInputElement>(null),launcher=useRef<HTMLButtonElement>(null);
  const tr=(key:string)=>t(lang,key);
  useEffect(()=>{const w=window as unknown as {SpeechRecognition?:unknown;webkitSpeechRecognition?:unknown};setMicAvailable(Boolean(w.SpeechRecognition||w.webkitSpeechRecognition));setSpeakerAvailable('speechSynthesis' in window);},[]);
  useEffect(()=>{if(open){textInput.current?.focus();}else{try{rec.current?.stop();}catch{}if('speechSynthesis'in window)window.speechSynthesis.cancel();}},[open]);
  useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight;},[messages,open]);
  useEffect(()=>{setMessages([]);setInput('');},[lang]);
  function speak(value:string){if(!voice||!speakerAvailable)return;try{window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(value);u.lang=speechLocales[lang];window.speechSynthesis.speak(u);}catch{}}
  function send(value:string){const q=value.trim().slice(0,500);if(!q)return;const result=replyFor(q,lang);setMessages(m=>[...m,{id:++nextId.current,role:'visitor',text:q},{id:++nextId.current,role:'assistant',text:result}]);setInput('');speak(result);}
  function close(){setOpen(false);launcher.current?.focus();}
  function startMic(){if(listening){rec.current?.stop();return;}try{const w=window as unknown as {SpeechRecognition?:new()=>SpeechRecognitionLike;webkitSpeechRecognition?:new()=>SpeechRecognitionLike};const Constructor=w.SpeechRecognition??w.webkitSpeechRecognition;if(!Constructor)return;const r=new Constructor();rec.current=r;r.lang=speechLocales[lang];r.interimResults=false;r.onresult=e=>setInput(e.results[0][0].transcript);r.onerror=()=>setListening(false);r.onend=()=>setListening(false);r.start();setListening(true);}catch{setListening(false);}}
  return <div className={'chat-root'+(cookieOpen?' chat-cookie-visible':'')}>
    {open&&<section className="chat-panel" aria-label={tr('chat.title')} onKeyDown={e=>{if(e.key==='Escape')close();}}>
      <div className="chat-header"><span className="chat-mark">B</span><div><strong>{tr('chat.title')}</strong><span>{tr('chat.sub')}</span></div><button className="icon-button" aria-label={tr('close')} onClick={close}>×</button></div>
      <div className="chat-tools"><label><span className="sr-only">{tr('language')}</span><select value={lang} onChange={e=>onLang(e.target.value as Lang)} aria-label={tr('language')}>{languages.map(l=><option key={l} value={l}>{languageFlags[l]} {languageNames[l]}</option>)}</select></label><button className="icon-button voice-button" aria-label={tr(voice?'boxa.speaker_on':'boxa.speaker_off')} aria-pressed={voice} disabled={!speakerAvailable} title={tr(voice?'boxa.speaker_on':'boxa.speaker_off')} onClick={()=>{setVoice(v=>!v);if(voice)window.speechSynthesis.cancel();}}>{voice?'🔊':'🔇'}</button></div>
      <div ref={log} className="chat-log" role="log" aria-live="polite"><div className="chat-bubble assistant">{tr('chat.greeting')}</div>{messages.map(m=><div className={'chat-bubble '+m.role} key={m.id}>{m.text}</div>)}</div>
      <div className="quick-questions">{(['projects','skills','experience','contact'] as const).map(k=><button key={k} onClick={()=>send(tr('chat.'+k))}>{tr('chat.'+k)}</button>)}</div>
      <form className="chat-input" onSubmit={e=>{e.preventDefault();send(input);}}><button type="button" className="icon-button" aria-label={tr(listening?'boxa.mic_stop':'boxa.mic_start')} title={micAvailable?'Optional browser speech recognition; audio may be processed by your browser provider.':tr('boxa.voice_unsupported')} disabled={!micAvailable} aria-pressed={listening} onClick={startMic}>{listening?'■':'🎙'}</button><input ref={textInput} value={input} maxLength={500} onChange={e=>setInput(e.target.value)} aria-label={tr('boxa.placeholder')} placeholder={listening?tr('boxa.listening'):tr('boxa.placeholder')}/><button type="submit" className="chat-send" disabled={!input.trim()} aria-label={tr('boxa.send')}>↗</button></form>
      <p className="chat-note">{tr('chat.disclaimer')}</p>
    </section>}
    <button ref={launcher} className="chat-launcher" aria-label={tr('chat.title')} aria-expanded={open} onClick={()=>setOpen(v=>!v)}><span className="chat-launch-mark">{open?'×':'B'}</span><span>{open?tr('close'):'BOXA'}</span></button>
  </div>;
}
