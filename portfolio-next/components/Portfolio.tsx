'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Image from 'next/image';
import { ThemeToggle } from './ThemeToggle';
import { projects, skills, experience, fallbackHobbies, languages, languageNames, languageFlags, GITHUB, LINKEDIN } from '@/lib/content';
import type { Lang, Project } from '@/lib/content';
import { t } from '@/lib/i18n';
import { CONSENT_COOKIE, LANG_COOKIE, getLang, parseConsent, setPreference } from '@/lib/privacy';
import type { Consent } from '@/lib/privacy';
import { loadHobbies, recordEvent, submitInquiry, validateInquiry } from '@/lib/db';
import type { AnalyticsEvent, Hobby, Inquiry } from '@/lib/db';

const studioDetails:Record<Lang,string[]> = {"en":["Eighteen fictional concepts across food, beauty, retail, wellness, pet care, accommodation, education, automotive, photography and other local services.","Explore interactive menus, catalogues, visit plans, estimates and website design inquiries.","Japanese and English portfolio concepts; no commissioned client projects, real bookings or purchases."],"fr":["Dix-huit concepts fictifs : restauration, beauté, commerce, bien-être, soins animaliers, hébergement, éducation, automobile, photographie et services locaux.","Menus, catalogues, planification de visites, devis et demandes de site interactifs.","Concepts en japonais et anglais ; aucune commande client, réservation ni vente réelle."],"ja":["飲食、美容、雑貨、ウェルネス、ペットケア、宿泊、教育、自動車整備、写真、地域サービスなど18の架空サイト。","メニュー、商品一覧、来店プラン、見積もり、サイト制作の相談を体験できます。","日英二言語の架空の制作例です。実際の受託制作、予約、購入ではありません。"],"sw":["Mifano kumi na nane ya kubuniwa: chakula, urembo, maduka, afya njema, huduma za wanyama, malazi, elimu, magari, picha na huduma za eneo.","Chunguza menyu, katalogi, mipango ya ziara, makadirio na maulizo ya tovuti.","Mifano ya Kijapani na Kiingereza; si miradi ya wateja, miadi au manunuzi halisi."],"rn":["Ivyerekanwa cumi n’umunani vy’akarorero: ibifungurwa, uburanga, amaduka, amagara, ibikoko, amacumbi, amashure, imodoka, amafoto n’ibikorwa vyo mu karere.","Raba amamenu, ibidandazwa, uburyo bwo gutegura kugendera, ibiciro vy’agateganyo no kubaza ivy’urubuga.","Ivyerekanwa mu Kiyapani n’Icingereza; si ibikorwa vy’abakiriya, amasango canke kugura vy’ukuri."]};
const sections=['home','projects','about','services','skills','experience','hobbies','contact'];
const primarySections=['home','projects','about','services','experience','contact'];
const serviceKeys=['web','mobile','aiot','db','automation','design'] as const;
const serviceMarks=['window','phone','cpu','database','arrow-repeat','brush'];
const topicKeys=['web','mobile','aiot','database','research','other'] as const;
const categories=['all','Mobility','AIoT','AI','Web'] as const;

function Icon({name,className=''}:{name:string;className?:string}){
  return <i aria-hidden="true" className={'bi bi-'+name+' '+className}/>;
}
function ClassicHeading({name,title,subtitle,center=true}:{name:string;title:string;subtitle?:string;center?:boolean}){
  return <><p className={'section__eyebrow'+(center?' center':'')}>{name.replace(/^\/\/\s*/, '')}</p><h2 className={'section__title'+(center?' center':'')}>{title}</h2>{subtitle&&<p className={'section__lede'+(center?' center':'')}>{subtitle}</p>}</>;
}
function HeroRole({lang}:{lang:Lang}){
  return <p className="hero__role">{t(lang,'hero.kicker')}</p>;
}
function ProjectCover({project}:{project:Project}){
  if(project.id==='toolbox')return <div className="project-cover cover-teal cover-toolbox" aria-hidden="true" style={{background:'#123d30'}}><img src="/assets/boxa-toolbox-card.webp" alt="" width={1200} height={630} loading="lazy" style={{width:'100%',height:'100%',objectFit:'contain',display:'block'}}/></div>;
  return <div className={`project-cover cover-${project.color} cover-${project.id}`} aria-hidden="true">
    <div className="cover-grid"/>
    <div className="cover-caption"><span>{project.category}</span><strong>{project.name}</strong></div>
    {project.id==='boxa'?<div className="mobility-visual"><div className="map-orbit orbit-a"/><div className="map-orbit orbit-b"/><div className="map-route route-a"/><div className="map-route route-b"/><div className="map-point point-a"/><div className="map-point point-b"/><div className="map-pin"><span>B</span></div><div className="map-chip">BOXA Ride</div></div>:project.id==='smartgas'?<div className="gas-visual"><div className="gas-device"><span>SMARTGAS</span><div className="gas-display"><span>IoT</span><strong>PAYG</strong><i/></div><div className="gas-leds"><i/><i/><i/></div></div><div className="gas-cylinder"><div className="gas-valve"/><div className="gas-body"/><div className="gas-foot"/></div></div>:<div className="cover-symbol"><span>{project.mark}</span><div className="symbol-lines"><i/><i/><i/></div></div>}
    <div className="cover-bottom"><span>{project.stack.slice(0,3).join(' · ')}</span><span>↗</span></div>
  </div>;
}
const slideControls: Record<Lang,[string,string,string,string]> = {
  en:['Featured showcase','Previous slide','Next slide','Slide'],
  fr:['À la une','Diapositive précédente','Diapositive suivante','Diapositive'],
  ja:['注目の紹介','前のスライド','次のスライド','スライド'],
  sw:['Maonyesho yaliyochaguliwa','Slaidi iliyotangulia','Slaidi inayofuata','Slaidi'],
  rn:['Ivyerekanwa vyatoranijwe','Igice ca mbere','Igice gikurikira','Igice'],
};
function HeroShowcase({lang}:{lang:Lang}){
  const [slide,setSlide]=useState(0);
  const touch=useRef<{x:number;y:number}|null>(null);
  const featured=projects.filter(p=>p.featured);
  const total=1+featured.length;
  const [region,previous,next,slideLabel]=slideControls[lang];
  const move=(step:number)=>setSlide(i=>(i+step+total)%total);
  return <div className="hero-showcase" role="region" aria-label={region}
    onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}else if(e.key==='ArrowRight'){e.preventDefault();move(1);}}}>
    <div className="showcase-viewport" onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}}
      onTouchEnd={e=>{if(!touch.current)return;const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;touch.current=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.3)move(dx>0?-1:1);}}>
      <div className="showcase-track" style={{transform:'translateX(-'+slide*100+'%)'}}>
        <div className="showcase-slide showcase-profile" aria-hidden={slide!==0}>
          <div className="showcase-portrait"><Image src="/assets/avatar.webp" alt="Portrait of Mugisha Dear Duvet" width={1024} height={1024} priority className="hero__photo"/></div>
          <div className="showcase-caption"><span>{t(lang,'hero.focus')}</span><strong>Dellyboo</strong></div>
        </div>
        {featured.map((p,i)=><div className="showcase-slide showcase-project" key={p.id} aria-hidden={slide!==i+1}>
          <div className="showcase-art"><ProjectCover project={p}/></div>
          <div className="showcase-caption"><span>{p.category} · {t(lang,'work.status.'+p.id)}</span><strong>{p.name}</strong>{p.id==='toolbox'&&p.href&&<a className="link-btn" href={p.href} target="_blank" rel="noopener noreferrer" tabIndex={slide===i+1?0:-1}>{t(lang,'work.toolbox')} <Icon name="box-arrow-up-right"/></a>}</div>
        </div>)}
      </div>
    </div>
    <div className="showcase-controls">
      <button className="showcase-arrow" type="button" onClick={()=>move(-1)} aria-label={previous}><Icon name="arrow-left"/></button>
      <div className="showcase-dots">{Array.from({length:total},(_,i)=><button type="button" key={i} aria-label={slideLabel+' '+(i+1)} aria-current={slide===i?'true':undefined} onClick={()=>setSlide(i)}><span/></button>)}</div>
      <button className="showcase-arrow" type="button" onClick={()=>move(1)} aria-label={next}><Icon name="arrow-right"/></button>
      <span className="sr-only" role="status" aria-live="polite">{slideLabel} {slide+1} / {total}</span>
    </div>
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
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window))return;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        entry.target.classList.add('entered');
        observer.unobserve(entry.target);
      }
    },{threshold:.12});
    document.querySelectorAll('.section__inner, .strip__inner').forEach(el=>observer.observe(el));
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
  const classic=(key:string)=>tr('classic.'+key);
  const skillIcons=['window-stack','hdd-network','database','phone','cpu','brush','tools'];
  const classicSkills=[...skills,{label:'workflow',tools:['Git & GitHub','Software debugging','Clear communication','Software testing']}];
  const projectIcons:Record<string,string>={boxa:'car-front',smartgas:'fire',talent:'people',nebonga:'globe',restaurant:'cup-hot',request:'clipboard-check',kobe:'geo-alt',studio:'window',toolbox:'tools'};
  return <div className="classic">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="navbar" id="navbar">
      <div className="navbar__inner">
        <a href="#home" className="brand" aria-label="Dellyboo home" onClick={()=>setMobileOpen(false)}><img className="dellyboo-mark" src="/favicon.svg?v=3" width="36" height="36" alt=""/><span className="brand__text">dellyboo</span></a>
        <nav className="nav-links" aria-label="Main navigation">
          {primarySections.map(id=><a key={id} href={'#'+id} className={'nav-link'+(active===id?' active':'')} aria-current={active===id?'location':undefined} onClick={()=>setActive(id)}>{tr('nav.'+id)}</a>)}
        </nav>
        <div className="navbar__right">
          <label className="language-control language-control--icon" title={tr('language')+': '+languageNames[lang]}><Icon name="globe2"/><span className="language-code" aria-hidden="true">{lang.toUpperCase()}</span><span className="sr-only">{tr('language')}</span><select value={lang} onChange={e=>chooseLanguage(e.target.value as Lang)} aria-label={tr('language')}>{languages.map(l=><option value={l} key={l}>{languageNames[l]}</option>)}</select></label>
          <ThemeToggle lang={lang}/>
          <a className="btn btn--sm btn--primary nav-cta" href="#contact"><Icon name="rocket-takeoff"/>{tr('nav.contactMe')}</a>
          <button ref={navButton} className={'nav-toggle'+(mobileOpen?' is-open':'')} type="button" aria-label={tr('nav.menu')} aria-controls="mobile-navigation" aria-expanded={mobileOpen} onClick={()=>setMobileOpen(v=>!v)}><span/><span/><span/></button>
        </div>
      </div>
      <nav id="mobile-navigation" className="classic-mobile-nav" aria-label="Mobile navigation" hidden={!mobileOpen}>
        {sections.map(id=><a className="nav-link" key={id} href={'#'+id} onClick={()=>{setMobileOpen(false);setActive(id);}} aria-current={active===id?'location':undefined}>{tr('nav.'+id)}</a>)}
      </nav>
    </header>
    <main id="main-content">
      <section id="home" className="hero" aria-labelledby="hero-title">
        <div className="hero__blobs" aria-hidden="true"><span className="blob blob--1"/><span className="blob blob--2"/><span className="blob blob--3"/></div>
        <div className="hero__inner">
          <div className="hero__copy">
            <p className="eyebrow"><span className="eyebrow__dot"/>{tr('hero.status')}</p>
            <h1 className="hero__title" id="hero-title">{classic('hero.greeting')} <span className="grad-text">Mugisha Dear Duvet</span></h1>
            <HeroRole lang={lang}/>
            <p className="hero__desc">{tr('hero.body')}</p>
            <div className="hero__actions" style={{flexWrap:'wrap'}}><a className="btn btn--primary" href="#projects"><Icon name="collection"/>{tr('hero.cta1')}</a><a className="btn btn--ghost" href="#contact"><Icon name="envelope"/>{tr('hero.cta2')}</a><a className="btn btn--ghost" href="/local-business/demos/" onClick={()=>track('studio_open')}><Icon name="window"/>{tr('nav.studio')}</a><a className="btn btn--ghost" href="https://dellyboo.github.io/pocket-toolbox/" target="_blank" rel="noopener noreferrer"><Icon name="tools"/>{tr('work.toolbox')}</a></div>
          </div>
          <HeroShowcase lang={lang}/>
        </div>
        <a href="#projects" className="scroll-cue" aria-label={tr('nav.projects')}><Icon name="arrow-down"/></a>
      </section>
      <section id="projects" className="section">
        <div className="section__inner"><ClassicHeading name={classic('projects.eyebrow')} title={classic('projects.title')} subtitle={classic('projects.lede')}/>
          <div className="tabs" role="group" aria-label="Filter projects">{categories.map(c=><button key={c} type="button" className={filter===c?'tab active':'tab'} aria-pressed={filter===c} onClick={()=>setFilter(c)}>{c==='all'?tr('work.all'):c}</button>)}</div>
          <div className="projects-grid">{filtered.map(p=><article className={'project-card'+(p.featured?' project-card--featured':'')} key={p.id}>
            {p.featured&&<div className="featured-art"><ProjectCover project={p}/></div>}
            <div className="project-card__body">
            <div className="project-card__top"><Icon name={projectIcons[p.id]||'code'}/><span className="project-card__tag-primary">{p.category} · {tr('work.status.'+p.id)}</span></div>
            <h3>{p.name}</h3><p>{tr('work.desc.'+p.id)}</p>
            <div className="project-card__tags">{p.stack.map(s=><span className="tag" key={s}>{s}</span>)}</div>
            <div className="project-card__links" style={p.sourceHref?{flexWrap:'wrap'}:undefined}><button className="link-btn" aria-label={p.name+': '+tr('work.details')} onClick={()=>openProject(p)}><Icon name="info-circle"/>{tr('work.details')}</button>{p.href&&<a className="link-btn" href={p.href} {...(p.href.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer'}:{})} onClick={()=>p.id==='studio'&&track('studio_open')}><Icon name={p.link==='View source'?'github':'box-arrow-up-right'}/>{tr(p.id==='studio'?'work.demos':p.link==='View source'?'work.source':'work.website')}</a>}{p.sourceHref&&<a className="link-btn" href={p.sourceHref} target="_blank" rel="noopener noreferrer"><Icon name="github"/>{tr('work.source')}</a>}</div>
            </div>
          </article>)}</div>
        </div>
      </section>
      <section id="about" className="section">
        <div className="section__inner about">
          <div className="about__copy"><ClassicHeading name={classic('about.eyebrow')} title={classic('about.title')} center={false}/><p className="about__text">{tr('about.p1')}</p><p className="about__text">{tr('about.p2')}</p><div className="about__links"><a href="#skills">{tr('nav.skills')} <Icon name="arrow-down-right"/></a><a href="#hobbies">{tr('nav.hobbies')} <Icon name="arrow-down-right"/></a></div></div>
          <div className="spec-card">
            <div className="spec-row"><span className="spec-key"><Icon name="geo-alt"/>{classic('about.location_label')}</span><span className="spec-val">Kobe, Japan · GMT+9</span></div>
            <div className="spec-row"><span className="spec-key"><Icon name="bullseye"/>{classic('about.focus_label')}</span><span className="spec-val">Web &amp; mobile apps · AI</span></div>
            <div className="spec-row"><span className="spec-key"><Icon name="stack"/>{classic('about.stack_label')}</span><span className="spec-val">Python · PHP · JavaScript · React · Supabase</span></div>
            <div className="spec-row"><span className="spec-key"><Icon name="mortarboard"/>{tr('about.education')}</span><span className="spec-val">Kobe Institute of Computing · Master’s<br/>Gujarat Technological University · B.E.</span></div>
            <div className="spec-row"><span className="spec-key"><Icon name="lightning-charge"/>{classic('about.availability_label')}</span><span className="spec-val status-open"><span className="status-dot"/>{tr('hero.status')}</span></div>
          </div>
        </div>
      </section>
      <section id="services" className="section">
        <div className="section__inner"><ClassicHeading name={classic('services.eyebrow')} title={classic('services.title')}/>
          <div className="services-grid">{serviceKeys.map((k,i)=><article className="service-card" key={k}><Icon name={serviceMarks[i]} className="service-card__icon"/><h3>{tr('services.'+k)}</h3><p>{tr('services.'+k+'.desc')}</p></article>)}</div>
        </div>
      </section>
      <section id="skills" className="section section--alt">
        <div className="section__inner"><ClassicHeading name={classic('skills.eyebrow')} title={classic('skills.title')} subtitle={classic('skills.lede')}/>
          <div className="panels">{classicSkills.map((skill,i)=><article className="panel" key={skill.label}><div className="panel__head"><Icon name={skillIcons[i]} className="panel__icon"/><h3>{skill.label==='workflow'?classic('skills.workflow'):tr('skills.'+skill.label)}</h3></div><ul className="panel__list">{skill.tools.map(tool=><li key={tool}><Icon name={tool.includes('SQL')||tool==='Supabase'?'database':i===3?'phone':i===4?'cpu':i===5?'palette':i===6?'check2-circle':'code-slash'}/>{tool}</li>)}</ul></article>)}</div>
        </div>
      </section>
      <section id="experience" className="section section--alt">
        <div className="section__inner"><ClassicHeading name={'// '+tr('nav.experience').toLowerCase()} title={tr('experience.title')} subtitle={tr('experience.subtitle')}/>
          <div className="experience-grid">{experience.map((e,i)=><article className="experience-card" key={e.company}><div className="experience-card__top"><span className="experience-card__type">{e.period}</span><Icon name={['mortarboard','building','code-slash','laptop','people','award'][i]}/></div><h3>{e.company}</h3><p className="experience-card__role">{e.role}</p><p>{e.desc}</p></article>)}</div>
        </div>
      </section>
      <section className="strip"><div className="section__inner strip__inner">{(['fast','comm','clean'] as const).map((k,i)=><div key={k} className="strip__item"><Icon name={['rocket-takeoff','chat-dots','code-square'][i]} className="strip__icon"/><h4>{classic('strip.'+k+'.title')}</h4><p>{classic('strip.'+k+'.desc')}</p></div>)}</div></section>
      <section id="hobbies" className="section section--alt">
        <div className="section__inner"><ClassicHeading name={classic('hobbies.eyebrow')} title={classic('hobbies.title')} subtitle={classic('hobbies.lede')}/>
          <div className="hobbies-grid">{hobbies.map(h=><button className="hobby-card" key={h.id} onClick={()=>setHobby(h)}><span className="hobby-card__media">{h.image_url?<img src={h.image_url} alt="" loading="lazy"/>:<Icon name={h.icon==='camera'?'camera':h.icon==='game'?'controller':h.icon==='globe'?'globe':'stars'}/>}</span><span className="hobby-card__body"><strong>{h.title}</strong><p>{h.description}</p><span className="hobby-card__more">{classic('hobbies.readmore')} <Icon name="arrow-up-right"/></span></span></button>)}</div>
        </div>
      </section>
      <section id="contact" className="section section--alt">
        <div className="section__inner contact">
          <div><ClassicHeading name={classic('contact.eyebrow')} title={classic('contact.title')} center={false}/><p className="about__text">{tr('contact.desc')}</p><div className="contact__direct"><a className="contact-line" href="#contact-form"><Icon name="envelope-at"/>{tr('contact.formLink')}</a><span className="contact-line contact-line--muted"><Icon name="geo-alt"/>Kobe, Japan · GMT+9</span></div><div className="socials"><a className="social-icon" href={GITHUB} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Icon name="github"/></a><a className="social-icon" href={LINKEDIN} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Icon name="linkedin"/></a><a className="social-icon" href="#contact-form" aria-label={tr('nav.contact')}><Icon name="envelope"/></a></div></div>
          <ContactForm lang={lang} onSuccess={()=>track('contact_submit')}/>
        </div>
      </section>
    </main>
    <footer className="footer"><div className="section__inner footer__inner"><span>© {new Date().getFullYear()} Mugisha Dear Duvet — Software Engineer</span><div className="footer__links"><a href="/local-business/" onClick={()=>track('studio_open')}>Local Web Studio</a><a href="/privacy/">{tr('cookies.privacy')}</a><button onClick={()=>setCookieOpen(true)}>{tr('cookies.manage')}</button><a className="back-to-top" href="#home"><Icon name="arrow-up-circle"/>{tr('footer.top')}</a></div></div></footer>
    <Modal open={selected!==null} onClose={()=>setSelected(null)} label={selected?.name||tr('work.details')} closeLabel={tr('close')}>
      {selected&&<><ProjectCover project={selected}/><div className="detail-content"><p className="section-kicker">{tr('work.status.'+selected.id)}</p><h2>{selected.name}</h2><p>{tr('work.desc.'+selected.id)}</p><h3>{tr('work.contribution')}</h3><ul className="detail-list">{(selected.localizedDetails?.[lang]||(selected.id==='studio'?studioDetails[lang]:selected.details)).map(d=><li key={d}>{d}</li>)}</ul><ul className="tag-list">{selected.stack.map(s=><li key={s}>{s}</li>)}</ul>{selected.href&&<a className="button primary" href={selected.href} {...(selected.href.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer'}:{})}>{tr(selected.id==='studio'?'work.demos':selected.link==='View source'?'work.source':'work.website')}</a>}{selected.sourceHref&&<a className="button" href={selected.sourceHref} target="_blank" rel="noopener noreferrer" style={{marginInlineStart:8}}><Icon name="github"/>{tr('work.source')}</a>}</div></>}
    </Modal>
    <Modal open={hobby!==null} onClose={()=>setHobby(null)} label={hobby?.title||tr('nav.hobbies')} closeLabel={tr('close')}>{hobby&&<div className="detail-content hobby-detail">{hobby.image_url&&<img src={hobby.image_url} alt={hobby.title} loading="lazy"/>}<h2>{hobby.title}</h2><p>{hobby.description}</p></div>}</Modal>
    {cookieOpen&&ready&&<aside className="cookie-banner" aria-label={tr('cookies.title')}><div className="cookie-copy"><p className="section-kicker">{tr('cookies.title')}</p><p>{tr('cookies.desc')}</p><a href="/privacy/">{tr('cookies.privacy')}</a></div><div className="cookie-actions"><button className="button secondary" onClick={()=>chooseConsent('essential')}>{tr('cookies.essential')}</button><button className="button primary" onClick={()=>chooseConsent('analytics')}>{tr('cookies.accept')}</button></div></aside>}
    <ChatAssistant lang={chatLang} onLang={setChatLang} cookieOpen={cookieOpen}/>
  </div>;
}

function ContactForm({lang,onSuccess}:{lang:Lang;onSuccess:()=>void}){
  const tr=(key:string)=>t(lang,key);
  const [name,setName]=useState(''),[email,setEmail]=useState(''),[topic,setTopic]=useState<string>('other'),[message,setMessage]=useState(''),[site,setSite]=useState('');
  const [status,setStatus]=useState<'idle'|'sending'|'saved'|'pending'|'failed'|'invalid'>('idle');
  const [sendResult,setSendResult]=useState<string>('');
  const submitting=useRef(false);
  const request=useRef<{id:string;signature:string}|null>(null);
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
      if(result.stored&&result.emailed){setStatus('saved');setSendResult('stored-and-email-accepted');setName('');setEmail('');setTopic('other');setMessage('');request.current=null;onSuccess();}
      else if(result.stored){setStatus('pending');setSendResult('stored-email-unconfirmed');}
      else setStatus('failed');
    }catch{setStatus('failed');}finally{submitting.current=false;}
  }
  return <form id="contact-form" className="contact-form" onSubmit={submit} aria-label={tr('nav.contact')} noValidate>
    <div className="form-row"><label>{tr('contact.form.name')}<input autoComplete="name" required minLength={2} maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder={tr('contact.form.name_ph')}/></label></div><div className="form-row"><label>{tr('contact.form.email')}<input autoComplete="email" type="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder={tr('contact.form.email_ph')}/></label></div>
    <div className="form-row"><label>{tr('contact.topic')}<select value={topic} onChange={e=>setTopic(e.target.value)}>{topicKeys.map(k=><option key={k} value={k}>{tr('contact.topic.'+k)}</option>)}</select></label></div>
    <div className="form-row"><label>{tr('contact.form.message')}<textarea required minLength={10} maxLength={3000} rows={6} value={message} onChange={e=>setMessage(e.target.value)} placeholder={tr('contact.form.message_ph')}/></label></div>
    <div className="form-honeypot" aria-hidden="true"><label>Website<input value={site} onChange={e=>setSite(e.target.value)} tabIndex={-1} autoComplete="off"/></label></div>
    <p className="form-notice">{tr('contact.notice')} <a href="/privacy/">{tr('cookies.privacy')}</a></p>
    <button type="submit" className="btn btn--primary btn--full submit-button" disabled={status==='sending'}>{status==='sending'?tr('contact.form.sending'):tr('contact.form.submit')}<Icon name="send"/></button>
    {(status==='saved'||status==='pending'||status==='failed'||status==='invalid')&&<p className={'form-result '+status} role="status" data-delivery={sendResult}>{tr(status==='saved'?'contact.saved':status==='pending'?'contact.savedNoEmail':status==='invalid'?'contact.invalid':'contact.failed')}</p>}
    <div className="email-fallback"><a href={LINKEDIN} target="_blank" rel="noopener noreferrer">{tr('contact.alternative')}</a></div>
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
      <div className="chat-header"><span className="chat-mark">B</span><div><strong>BOXA</strong><span>{tr('chat.sub')}</span></div><button className="icon-button" aria-label={tr('close')} onClick={close}>×</button></div>
      <div className="chat-tools"><label><span className="sr-only">{tr('language')}</span><select value={lang} onChange={e=>onLang(e.target.value as Lang)} aria-label={tr('language')}>{languages.map(l=><option key={l} value={l}>{languageFlags[l]} {languageNames[l]}</option>)}</select></label><button className="icon-button voice-button" aria-label={tr(voice?'boxa.speaker_on':'boxa.speaker_off')} aria-pressed={voice} disabled={!speakerAvailable} title={tr(voice?'boxa.speaker_on':'boxa.speaker_off')} onClick={()=>{setVoice(v=>!v);if(voice)window.speechSynthesis.cancel();}}><Icon name={voice?'volume-up':'volume-mute'}/></button></div>
      <div ref={log} className="chat-log" role="log" aria-live="polite"><div className="chat-bubble assistant">{tr('chat.greeting')}</div>{messages.map(m=><div className={'chat-bubble '+m.role} key={m.id}>{m.text}</div>)}</div>
      <div className="quick-questions">{(['projects','skills','experience','contact'] as const).map(k=><button key={k} onClick={()=>send(tr('chat.'+k))}>{tr('chat.'+k)}</button>)}</div>
      <form className="chat-input" onSubmit={e=>{e.preventDefault();send(input);}}><button type="button" className="icon-button" aria-label={tr(listening?'boxa.mic_stop':'boxa.mic_start')} title={micAvailable?'Optional browser speech recognition; audio may be processed by your browser provider.':tr('boxa.voice_unsupported')} disabled={!micAvailable} aria-pressed={listening} onClick={startMic}><Icon name={listening?'stop-fill':'mic'}/></button><input ref={textInput} value={input} maxLength={500} onChange={e=>setInput(e.target.value)} aria-label={tr('boxa.placeholder')} placeholder={listening?tr('boxa.listening'):tr('boxa.placeholder')}/><button type="submit" className="chat-send" disabled={!input.trim()} aria-label={tr('boxa.send')}><Icon name="arrow-up"/></button></form>
      <p className="chat-note">{tr('chat.disclaimer')}</p>
    </section>}
    <button ref={launcher} className="chat-launcher" aria-label={tr('chat.title')} aria-expanded={open} onClick={()=>setOpen(v=>!v)}><span className="chat-launch-mark" aria-hidden="true">B</span><span>BOXA</span><Icon name={open?'chevron-down':'chevron-up'} className="chat-launch-chevron"/></button>
  </div>;
}
