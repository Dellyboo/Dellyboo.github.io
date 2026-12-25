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
  assert.equal(await page.locator('.project-card').count(),8);
  await page.getByRole('button',{name:'AIoT',exact:true}).click();assert.equal(await page.locator('.project-card').count(),1);
  await page.getByRole('button',{name:'SmartGas Energy: Project details',exact:true}).click();
  assert.equal(await page.locator('dialog[open]').count(),1);
  await page.keyboard.press('Escape');assert.equal(await page.locator('dialog[open]').count(),0);
  await page.getByRole('button',{name:'All projects',exact:true}).click();assert.equal(await page.locator('.project-card').count(),8);
  await page.getByRole('button',{name:'BOXA Assistant',exact:true}).click();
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
  // Every supported language and each representative width must fit without horizontal overflow.
  for(const lang of ['en','fr','ja','sw','rn']){
    await page.locator('.language-control select').selectOption(lang);
    await page.waitForTimeout(75);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    for(const width of [320,375,768,1024,1440]){
      await page.setViewportSize({width,height:900});await page.waitForTimeout(35);
      const measure=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
      assert.ok(measure.scroll<=measure.viewport+1,lang+' layout overflows at '+width+': '+JSON.stringify(measure));
    }
  }
  await page.locator('.language-control select').selectOption('en');
  await page.setViewportSize({width:390,height:844});await page.goto(base+'/#home');
  await page.getByRole('button',{name:'Menu',exact:true}).click();assert.ok(await page.locator('#mobile-navigation').isVisible());
  await page.locator('#mobile-navigation').getByRole('link',{name:'Contact',exact:true}).click();assert.equal(await page.locator('#mobile-navigation').isVisible(),false);
  await page.goto(base+'/#home');await page.waitForTimeout(150);await page.screenshot({path:'/tmp/dellyboo-mobile.png',fullPage:false});
  await page.setViewportSize({width:1440,height:900});await page.goto(base+'/#home');await page.waitForTimeout(150);await page.screenshot({path:'/tmp/dellyboo-desktop.png',fullPage:false});
  await page.goto(base+'/privacy/');assert.match(await page.locator('h1').innerText(),/Privacy/);
  await page.goto(base+'/local-business/');await page.getByRole('button',{name:'Switch to Japanese'}).click();assert.match(await page.locator('h1').innerText(),/見つけやすく/);await page.getByRole('button',{name:'Switch to English'}).click();await page.getByRole('button',{name:'Generate inquiry preview'}).click();assert.match(await page.getByRole('status').innerText(),/¥39,000/);
  for(const demo of ['harbor-spice','iron-line']){await page.goto(base+'/local-business/'+demo+'/');assert.ok(await page.locator('h1').isVisible());for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});const m=await page.evaluate(()=>({screen:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.ok(m.scroll<=m.screen+1,demo+' horizontal overflow '+width);}}
  assert.deepEqual(errors,[],'No uncaught browser errors');
  console.log('PASS: 25 language/viewport combinations, project filters and modal, chat, consent accept/reject/revoke, mocked contact success/error, mobile navigation, privacy page, studio preview and both live demo layouts.');
}finally{for(const page of pages)await page.close();await context.close();await browser.close();server.close();}
