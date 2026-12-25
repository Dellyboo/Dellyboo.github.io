// Run only from an actual Dellyboo.github.io repository checkout.
// Builds are published at the repository root so the existing GitHub Pages branch configuration remains unchanged.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const root=path.dirname(source);
const out=path.join(source,'out');
if(path.basename(source)!=='portfolio-next'||!(await fs.stat(path.join(root,'.git')).catch(()=>null)))throw Error('Use the portfolio-next directory inside a real repository checkout.');
await fs.access(path.join(out,'index.html'));
// The hand-maintained local-business hub and demo files contain the canonical 18 concepts and existing direct contact integration. Never replace them with the simplified source fallback.
const preserveStudio=await fs.stat(path.join(root,'local-business','interest.js')).then(()=>true).catch(()=>false);
const hasLiveRoutes=await fs.stat(path.join(root,'contact','index.html')).then(()=>true).catch(()=>false);
const hasSourceRoutes=await fs.stat(path.join(source,'app','contact','page.tsx')).then(()=>true).catch(()=>false);
if(hasLiveRoutes&&!hasSourceRoutes)throw Error('The live portfolio has independent routes. Finish and test the source route migration before replacing its static export.');
const managed=['_next','_not-found','404','privacy','assets',...(preserveStudio?[]:['local-business'])];
for(const name of managed){await fs.rm(path.join(root,name),{recursive:true,force:true});}
for(const name of await fs.readdir(root)){if(name.startsWith('__next.')||name==='index.txt')await fs.rm(path.join(root,name),{force:true});}
for(const entry of await fs.readdir(out)){if(preserveStudio&&entry==='local-business')continue;await fs.cp(path.join(out,entry),path.join(root,entry),{recursive:true,force:true});}
await fs.writeFile(path.join(root,'.nojekyll'),'');
console.log('Static output copied. Review git diff before committing/pushing.');
