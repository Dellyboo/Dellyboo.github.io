// Converts an authorized Firestore JSON export to a portfolio-only SQL import.
// Run locally. NEVER commit the input or output, because contact messages contain personal information.
// Usage: node scripts/prepare-firestore-import.mjs hobbies|messages export.json private-import.sql
import fs from 'node:fs';
import crypto from 'node:crypto';
const [kind,input,output]=process.argv.slice(2);
if(!['hobbies','messages'].includes(kind)||!input||!output)throw Error('Usage: node scripts/prepare-firestore-import.mjs hobbies|messages export.json private-import.sql');
if(fs.existsSync(output))throw Error('Output exists: choose a new private path.');
const raw=JSON.parse(fs.readFileSync(input,'utf8'));
const values=Array.isArray(raw)?raw:raw.documents;
if(!Array.isArray(values))throw Error('Provide a JSON array of documents or a Firestore REST documents object; binary managed backups need an authorized conversion first.');
function unpack(v){if(!v||typeof v!=='object')return v;for(const k of ['stringValue','integerValue','doubleValue','booleanValue','timestampValue','nullValue'])if(k in v)return v[k==='integerValue'?'integerValue':k];if(v.mapValue)return Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,val])=>[k,unpack(val)]));if(v.arrayValue)return (v.arrayValue.values||[]).map(unpack);return v;}
const lit=v=>v===null?'null':"'"+String(v).replaceAll("'","''")+"'";
const idFor=(d,index)=>String(d.id||d.name?.split('/').at(-1)||crypto.createHash('sha256').update(JSON.stringify(d)).digest('hex')+'-'+index);
const sql=['begin;'];const invalid=[];
for(let i=0;i<values.length;i++){
  const d=values[i];const id=idFor(d,i);const f=d.fields?Object.fromEntries(Object.entries(d.fields).map(([k,v])=>[k,unpack(v)])):d.data||d;
  try{
    if(kind==='hobbies'){
      const title=String(f.title||'').trim(),desc=String(f.description||'').trim(),image=f.image_url||f.image||null,order=Number(f.order??f.sort_order??i);
      if(!title||title.length>120||!desc||desc.length>2000||(image&&!String(image).startsWith('https://'))||!Number.isInteger(order))throw Error('Invalid hobby fields');
      const icon=String(f.icon||'').includes('camera')?'camera':String(f.icon||'').includes('controller')?'game':String(f.icon||'').includes('signpost')?'globe':'spark';
      sql.push(`insert into public.portfolio_hobbies(legacy_id,title,description,image_url,icon,sort_order) values (${lit(id)},${lit(title)},${lit(desc)},${lit(image)},${lit(icon)},${order}) on conflict (legacy_id) do nothing;`);
    }else{
      const name=String(f.name||'').trim(),email=String(f.email||'').trim().toLowerCase(),message=String(f.message||'').trim();
      if(name.length<2||name.length>100||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||message.length<10||message.length>3000)throw Error('Fields are outside the new limits; keep this record in the original export for manual review.');
      const stamp=f.timestamp||f.createdAt||f.created_at||d.createTime;
      let date=null;if(typeof stamp==='string'&&Number.isFinite(Date.parse(stamp)))date=new Date(stamp).toISOString();else if(stamp&&typeof stamp==='object'&&Number.isFinite(stamp._seconds??stamp.seconds))date=new Date((stamp._seconds??stamp.seconds)*1000).toISOString();
      sql.push(`insert into public.portfolio_messages(request_id,legacy_id,name,email,topic,message,locale,created_at) values (gen_random_uuid(),${lit(id)},${lit(name)},${lit(email)},'other',${lit(message)},'en',${date?lit(date)+'::timestamptz':'now()'}) on conflict (legacy_id) do nothing;`);
    }
  }catch(e){invalid.push({id,error:e.message});}
}
if(kind==='hobbies'&&sql.length>1)sql.push("update public.portfolio_hobbies set published=false where legacy_id like 'seed-%';");
sql.push('commit;');
fs.writeFileSync(output,sql.join('\n')+'\n',{mode:0o600,flag:'wx'});
console.log(`Prepared ${values.length-invalid.length} of ${values.length} records privately. ${invalid.length} records require manual review. The original export is unchanged.`);
for(const row of invalid)console.log(row.id,row.error);
