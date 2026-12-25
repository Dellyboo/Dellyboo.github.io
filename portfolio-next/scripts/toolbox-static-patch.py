"""Apply the Toolbox feature to v4's checked-in static export until source routing is rebuilt.
Run from repository root; preserves previous versioned bundle and unrelated routes.
"""
from pathlib import Path
import json,re,html
ROOT=Path.cwd()
def replace_once(text,old,new):
 if text.count(old)!=1: raise RuntimeError(f'expected one occurrence, got {text.count(old)}: {old[:120]}')
 return text.replace(old,new,1)
def j(x): return json.dumps(x,ensure_ascii=False,separators=(',',':'))
content=(ROOT/'portfolio-next/lib/content.ts').read_text()
project=json.loads(re.search(r'export const projects: Project\[\] = \[\s*(\{[^\n]+\}),',content).group(1))
i18n=(ROOT/'portfolio-next/lib/i18n.ts').read_text()
keys={key:json.loads(re.search(r" '"+re.escape(key)+r"':(\[[^\n]+\]),",i18n).group(1)) for key in ['work.toolbox','work.status.toolbox','work.desc.toolbox']}
old_bundle=ROOT/'_next/static/chunks/portfolio-routes-v4.js'
s=old_bundle.read_text()
s=replace_once(s,'y=[{id:"boxa"','y=['+j(project)+',{id:"boxa"')
s=replace_once(s,'"work.demos":[' ,','.join(j(k)+':'+j(v) for k,v in keys.items())+',"work.demos":[')
old='function dQ({project:a}){return'
new='function dQ({project:a}){if("toolbox"===a.id)return(0,q.jsx)("div",{className:"project-cover cover-teal cover-toolbox","aria-hidden":"true",style:{background:"#123d30"},children:(0,q.jsx)("img",{src:"/assets/boxa-toolbox-card.webp",alt:"",width:1200,height:630,loading:"lazy",style:{width:"100%",height:"100%",objectFit:"contain",display:"block"}})});return'
s=replace_once(s,old,new)
s=replace_once(s,'(0,q.jsx)("strong",{children:c.name})]})]},c.id))','(0,q.jsx)("strong",{children:c.name}),"toolbox"===c.id&&c.href&&(0,q.jsxs)("a",{className:"link-btn",href:c.href,target:"_blank",rel:"noopener noreferrer",tabIndex:b===d+1?0:-1,children:[G(a,"work.toolbox")," ",(0,q.jsx)(dN,{name:"box-arrow-up-right"})]})]})]},c.id))')
s=replace_once(s,'studio:"window"};return','studio:"window",toolbox:"tools"};return')
s=replace_once(s,'G(a,"nav.studio")]})]})]}),(0,q.jsx)(dS,{lang:a})','G(a,"nav.studio")]}),(0,q.jsxs)("a",{className:"btn btn--ghost",href:"https://dellyboo.github.io/pocket-toolbox/",target:"_blank",rel:"noopener noreferrer",children:[(0,q.jsx)(dN,{name:"tools"}),G(a,"work.toolbox")]})]})]}),(0,q.jsx)(dS,{lang:a})')
s=replace_once(s,'className:"project-card__links",children:[','className:"project-card__links",style:b.sourceHref?{flexWrap:"wrap"}:void 0,children:[')
s=replace_once(s,'G(a,"studio"===b.id?"work.demos":"View source"===b.link?"work.source":"work.website")]})]})]})]},b.id))','G(a,"studio"===b.id?"work.demos":"View source"===b.link?"work.source":"work.website")]}),b.sourceHref&&(0,q.jsxs)("a",{className:"link-btn",href:b.sourceHref,target:"_blank",rel:"noopener noreferrer",children:[(0,q.jsx)(dN,{name:"github"}),G(a,"work.source")]})]})]})]},b.id))')
s=replace_once(s,'children:("studio"===o.id?','children:(o.localizedDetails?.[a]||("studio"===o.id?')
s=replace_once(s,'||o.details:o.details).map','||o.details:o.details)).map')
s=replace_once(s,'children:G(a,"studio"===o.id?"work.demos":"View source"===o.link?"work.source":"work.website")})]})]})}','children:G(a,"studio"===o.id?"work.demos":"View source"===o.link?"work.source":"work.website")}),o.sourceHref&&(0,q.jsxs)("a",{className:"button",href:o.sourceHref,target:"_blank",rel:"noopener noreferrer",style:{marginInlineStart:8},children:[(0,q.jsx)(dN,{name:"github"}),G(a,"work.source")]})]})]})}')
(ROOT/'_next/static/chunks/portfolio-routes-v5.js').write_text(s)
cover='<div class="project-cover cover-teal cover-toolbox" aria-hidden="true" style="background:#123d30"><img src="/assets/boxa-toolbox-card.webp" alt="" width="1200" height="630" loading="lazy" style="width:100%;height:100%;object-fit:contain;display:block"/></div>'
link=project['href'];source=project['sourceHref'];openLabel=keys['work.toolbox'][0];status=keys['work.status.toolbox'][0];desc=html.escape(keys['work.desc.toolbox'][0],quote=False)
icon=lambda n:'<i aria-hidden="true" class="bi bi-'+n+' "></i>'
slide='<div class="showcase-slide showcase-project" aria-hidden="true"><div class="showcase-art">'+cover+'</div><div class="showcase-caption"><span>Web<!-- --> · <!-- -->'+status+'</span><strong>BOXA Toolbox</strong><a class="link-btn" href="'+link+'" target="_blank" rel="noopener noreferrer" tabindex="-1">'+openLabel+'<!-- --> <!-- -->'+icon('box-arrow-up-right')+'</a></div></div>'
card='<article class="project-card project-card--featured"><div class="featured-art">'+cover+'</div><div class="project-card__body"><div class="project-card__top">'+icon('tools')+'<span class="project-card__tag-primary">Web<!-- --> · <!-- -->'+status+'</span></div><h3>BOXA Toolbox</h3><p>'+desc+'</p><div class="project-card__tags">'+''.join('<span class="tag">'+html.escape(t)+'</span>' for t in project['stack'])+'</div><div class="project-card__links" style="flex-wrap:wrap"><button class="link-btn" aria-label="BOXA Toolbox: Project details">'+icon('info-circle')+'Project details</button><a class="link-btn" href="'+link+'" target="_blank" rel="noopener noreferrer">'+icon('box-arrow-up-right')+'Visit website</a><a class="link-btn" href="'+source+'" target="_blank" rel="noopener noreferrer">'+icon('github')+'View source</a></div></div></article>'
for route in ['index.html','projects/index.html','about/index.html','services/index.html','skills/index.html','experience/index.html','hobbies/index.html','contact/index.html','index.txt']:
 p=ROOT/route;data=p.read_text()
 if route=='index.html':
  data=replace_once(data,'</a></div></div><div class="hero-showcase"', '</a><a class="btn btn--ghost" href="'+link+'" target="_blank" rel="noopener noreferrer">'+icon('tools')+openLabel+'</a></div></div><div class="hero-showcase"')
  data=replace_once(data,'Dellyboo</strong></div></div><div class="showcase-slide showcase-project" aria-hidden="true">','Dellyboo</strong></div></div>'+slide+'<div class="showcase-slide showcase-project" aria-hidden="true">')
  data=replace_once(data,'aria-label="Slide 3"><span></span></button></div>','aria-label="Slide 3"><span></span></button><button type="button" aria-label="Slide 4"><span></span></button></div>')
  data=replace_once(data,'1<!-- --> / <!-- -->3</span>','1<!-- --> / <!-- -->4</span>')
 if route=='projects/index.html':
  data=replace_once(data,'<div class="projects-grid"><article','<div class="projects-grid">'+card+'<article')
 data=data.replace('portfolio-routes-v4.js','portfolio-routes-v5.js')
 p.write_text(data)
