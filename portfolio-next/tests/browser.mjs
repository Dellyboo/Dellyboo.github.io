import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const out=path.resolve('out');
const MIME={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.xml':'application/xml','.woff2':'font/woff2','.woff':'font/woff'};
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    let file=path.resolve(out,'.'+decodeURIComponent(url.pathname));
    if(!file.startsWith(out+path.sep)&&file!==out){res.writeHead(403);return res.end();}
    if((await fs.stat(file)).isDirectory())file=path.join(file,'index.html');
    const body=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(body);
  }catch{res.writeHead(404);res.end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
let eventCount=0,contactCount=0,failSubmission=false,failEmail=false; const savedIDs=new Set();
const context=await browser.newContext({viewport:{width:1440,height:900}});
const pages=[];
const errors=[];
const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','content-type':'application/json'};
await context.route('**/rest/v1/portfolio_*',async route=>{
  const url=route.request().url();
  if(route.request().method()==='OPTIONS')return route.fulfill({status:200,headers});
  if(url.includes('portfolio_hobbies'))return route.fulfill({status:200,headers,body:JSON.stringify([{id:'test-hobby',title:'Photography',description:'QA data from the mocked database.',image_url:null,icon:'camera',sort_order:1}])});
  if(url.includes('portfolio_analytics_intake')){eventCount++;return route.fulfill({status:201,headers,body:''});}
  if(url.includes('portfolio_messages')){contactCount++;const id=route.request().postDataJSON().request_id;if(failSubmission)return route.fulfill({status:503,headers,body:JSON.stringify({message:'Unavailable'})});if(savedIDs.has(id))return route.fulfill({status:409,headers,body:JSON.stringify({code:'23505',message:'Duplicate request ID'})});savedIDs.add(id);return route.fulfill({status:201,headers,body:''});}
  return route.abort();
});
await context.route('https://api.emailjs.com/**',route=>route.fulfill({status:(failSubmission||failEmail)?503:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:(failSubmission||failEmail)?'Unavailable':'OK'}));
async function makePage(){const p=await context.newPage();pages.push(p);p.on('pageerror',e=>errors.push(e.message));return p;}
try{
  const page=await makePage();await page.goto(base+'/#home');await page.getByText('Your privacy choices').waitFor();
  assert.equal(eventCount,0,'No analytics before consent');
  await page.getByRole('button',{name:'Essential only',exact:true}).click();await page.waitForTimeout(150);
  assert.equal(eventCount,0,'No analytics after essential-only choice');
  assert.equal(await page.locator('.language-code').innerText(),'EN');
  assert.equal(await page.locator('.navbar .dellyboo-mark').count(),1);
  assert.equal(await page.locator('.showcase-slide[aria-hidden="false"]').count(),1);
  await page.getByRole('button',{name:'Next slide',exact:true}).click();
  assert.match(await page.locator('.showcase-slide[aria-hidden="false"]').innerText(),/BOXA Ride/);
  await page.getByRole('button',{name:'Next slide',exact:true}).click();
  assert.match(await page.locator('.showcase-slide[aria-hidden="false"]').innerText(),/SmartGas Energy/);
  await page.getByRole('button',{name:'Next slide',exact:true}).click();
  assert.match(await page.locator('.showcase-slide[aria-hidden="false"]').innerText(),/Dellyboo/);
  await page.getByRole('button',{name:'Previous slide',exact:true}).click();
  assert.match(await page.locator('.showcase-slide[aria-hidden="false"]').innerText(),/SmartGas Energy/);
  await page.getByRole('button',{name:'Slide 1',exact:true}).click();

  assert.equal(await page.locator('.project-card').count(),8);
  await page.getByRole('button',{name:'AIoT',exact:true}).click();assert.equal(await page.locator('.project-card').count(),1);
  await page.getByRole('button',{name:'SmartGas Energy: Project details',exact:true}).click();
  assert.equal(await page.locator('dialog[open]').count(),1);
  await page.keyboard.press('Escape');assert.equal(await page.locator('dialog[open]').count(),0);
  await page.getByRole('button',{name:'All projects',exact:true}).click();assert.equal(await page.locator('.project-card').count(),8);
  await page.getByRole('button',{name:'BOXA Assistant',exact:true}).click();
  assert.equal(await page.locator('.chat-launch-mark').innerText(),'B');
  const chatBounds=await page.locator('.chat-panel').boundingBox();assert.ok(chatBounds.x<40,'Chat panel opens at bottom left');
  await page.getByRole('button',{name:'Projects',exact:true}).click();await page.locator('.chat-bubble.assistant').last().waitFor();assert.match(await page.locator('.chat-log').innerText(),/BOXA Ride/);
  await page.locator('.chat-header').getByRole('button',{name:'Close'}).click();
  await page.getByRole('button',{name:'Cookie settings',exact:true}).click();await page.getByRole('button',{name:'Allow analytics',exact:true}).click();
  await page.waitForTimeout(200);assert.equal(eventCount,1,'Analytics only after explicit opt-in');
  await page.getByRole('button',{name:'BOXA Ride: Project details',exact:true}).click();await page.waitForTimeout(200);assert.equal(eventCount,2);
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Cookie settings',exact:true}).click();await page.getByRole('button',{name:'Essential only',exact:true}).click();await page.getByRole('button',{name:'BOXA Ride: Project details',exact:true}).click();await page.waitForTimeout(200);assert.equal(eventCount,2,'Revocation stops future analytics');await page.keyboard.press('Escape');
  const form=page.getByRole('form',{name:'Contact',exact:true});
  await form.getByRole('button',{name:'Send message',exact:false}).click();assert.match(await form.getByRole('status').innerText(),/Check your name/);
  await form.getByLabel('Name',{exact:true}).fill('QA Visitor');await form.getByLabel('Email',{exact:true}).fill('qa@example.invalid');await form.getByLabel('Project details',{exact:true}).fill('This is a mocked browser test of the contact form.');
  await form.getByRole('button',{name:'Send message',exact:false}).click();await form.getByText('Your inquiry has been received. Thank you!').waitFor();assert.equal(contactCount,1);assert.equal(await form.getByLabel('Name',{exact:true}).inputValue(),'');
  failSubmission=true;
  await form.getByLabel('Name',{exact:true}).fill('QA Offline');await form.getByLabel('Email',{exact:true}).fill('qa@example.invalid');await form.getByLabel('Project details',{exact:true}).fill('This message must stay in the form after an error.');
  await form.getByRole('button',{name:'Send message',exact:false}).click();await form.getByText('I couldn’t confirm delivery.',{exact:false}).waitFor();assert.equal(await form.getByLabel('Name',{exact:true}).inputValue(),'QA Offline');failSubmission=false;
  failEmail=true;
  await form.getByRole('button',{name:'Send message',exact:false}).click();await form.getByText('Your message was saved securely, but the email notification could not be confirmed.',{exact:false}).waitFor();
  assert.equal(await form.getByLabel('Name',{exact:true}).inputValue(),'QA Offline');const savedCount=savedIDs.size;
  failEmail=false;
  await form.getByRole('button',{name:'Send message',exact:false}).click();await form.getByText('Your inquiry has been received. Thank you!').waitFor();assert.equal(savedIDs.size,savedCount,'Retry did not create another DB row');
  // Check both theme palettes across languages and viewports; test actual header bounds, not just body overflow.
  for(const theme of ['dark','light']){
    if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('.theme-toggle').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
    for(const lang of ['en','fr','ja','sw','rn']){
      await page.locator('.language-control select').selectOption(lang);
      await page.waitForTimeout(50);
      assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.equal(await page.locator('.language-code').innerText(),lang.toUpperCase());
      for(const width of [320,375,768,1024,1100,1280,1440]){
        await page.setViewportSize({width,height:900});await page.waitForTimeout(30);
        const m=await page.evaluate(()=>{const toggle=document.querySelector('.theme-toggle').getBoundingClientRect();const nav=document.querySelector('.navbar__right').getBoundingClientRect();const content=[...document.querySelectorAll('.hero__title,.project-card,.project-card__body,.panel,.service-card,.nav-links')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.getBoundingClientRect());return {viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,toggleRight:toggle.right,toggleLeft:toggle.left,navRight:nav.right,contentRight:Math.max(...content.map(r=>r.right)),contentLeft:Math.min(...content.map(r=>r.left))};});
        assert.ok(m.scroll<=m.viewport+1&&m.toggleLeft>=0&&m.toggleRight<=m.viewport+1&&m.navRight<=m.viewport+1&&m.contentRight<=m.viewport+1&&m.contentLeft>=-1,theme+' '+lang+' layout overflows at '+width+': '+JSON.stringify(m));
      }
    }
  }
  await page.locator('.language-control select').selectOption('en');
  await page.reload();await page.getByRole('button',{name:'Switch to dark theme'}).waitFor();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'light','Light preference survives reload');
  assert.equal(eventCount,2,'Theme changes do not send analytics after revocation');
  for (const [width,height,label] of [[1440,900,'desktop'],[390,844,'mobile']]){
    await page.setViewportSize({width,height});
    for (const theme of ['light','dark']){
      if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('.theme-toggle').click();
      await page.goto(base+'/#home');await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await page.waitForTimeout(750);await page.screenshot({path:'/tmp/dellyboo-theme-'+theme+'-'+label+'.png'});
      if(label==='desktop'){await page.evaluate(()=>window.scrollTo({top:document.querySelector('#projects').offsetTop-76,behavior:'instant'}));await page.waitForTimeout(650);await page.screenshot({path:'/tmp/dellyboo-projects-'+theme+'.png'});}
    }
  }
  await page.locator('.theme-toggle').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  await page.goto(base+'/privacy/');assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  await page.getByRole('button',{name:'Switch to dark theme'}).click();
  await page.goto(base+'/#home');assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.locator('.language-control select').selectOption('en');
  await page.setViewportSize({width:390,height:844});await page.goto(base+'/#home');
  await page.getByRole('button',{name:'BOXA Assistant',exact:true}).click();
  const mobilePanel=await page.locator('.chat-panel').boundingBox();assert.ok(mobilePanel.x>=0&&mobilePanel.x+mobilePanel.width<=390&&mobilePanel.y>=0,'Mobile chat fits viewport');
  await page.waitForTimeout(350);await page.screenshot({path:'/tmp/dellyboo-boxa-chat-mobile.png'});
  await page.locator('.chat-header').getByRole('button',{name:'Close'}).click();
  await page.getByRole('button',{name:'Menu',exact:true}).click();assert.ok(await page.locator('#mobile-navigation').isVisible());
  await page.locator('#mobile-navigation').getByRole('link',{name:'Contact',exact:true}).click();assert.equal(await page.locator('#mobile-navigation').isVisible(),false);
  await page.goto(base+'/#home');await page.waitForTimeout(150);await page.screenshot({path:'/tmp/dellyboo-mobile.png',fullPage:false});
  await page.setViewportSize({width:1440,height:900});await page.goto(base+'/#home');await page.waitForTimeout(150);await page.screenshot({path:'/tmp/dellyboo-desktop.png',fullPage:false});
  await page.goto(base+'/privacy/');assert.match(await page.locator('h1').innerText(),/Privacy/);
  await page.goto(base+'/local-business/');await page.getByRole('button',{name:'Switch to Japanese'}).click();assert.match(await page.locator('h1').innerText(),/見つけやすく/);await page.getByRole('button',{name:'Switch to English'}).click();await page.getByRole('button',{name:'Generate inquiry preview'}).click();assert.match(await page.getByRole('status').innerText(),/¥39,000/);
  for(const demo of ['harbor-spice','iron-line']){await page.goto(base+'/local-business/'+demo+'/');assert.ok(await page.locator('h1').isVisible());for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});const m=await page.evaluate(()=>({screen:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.ok(m.scroll<=m.screen+1,demo+' horizontal overflow '+width);}}
  assert.deepEqual(errors,[],'No uncaught browser errors');
  console.log('PASS: 70 theme/language/viewport combinations, persistent theme across reloads and pages, project filters and modal, chat, consent accept/reject/revoke, mocked contact success/error, mobile navigation, privacy page, studio preview and both live demo layouts.');
}finally{for(const page of pages)await page.close();await context.close();await browser.close();server.close();}
