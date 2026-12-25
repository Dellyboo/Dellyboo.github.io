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
const managed=['_next','_not-found','404','privacy','local-business','assets'];
for(const name of managed){await fs.rm(path.join(root,name),{recursive:true,force:true});}
for(const name of await fs.readdir(root)){if(name.startsWith('__next.')||name==='index.txt')await fs.rm(path.join(root,name),{force:true});}
for(const entry of await fs.readdir(out)){await fs.cp(path.join(out,entry),path.join(root,entry),{recursive:true,force:true});}
await fs.writeFile(path.join(root,'.nojekyll'),'');
console.log('Static output copied. Review git diff before committing/pushing.');
