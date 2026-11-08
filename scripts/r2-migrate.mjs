#!/usr/bin/env node
import { readFile, writeFile, appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { parseCsv } from './r2-inventory/validate.mjs';
import { csv } from './r2-inventory/csv.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'migration/execution');
const finalPath = path.join(root, 'migration/mapping/final-object-key-mapping.csv');
const fields = ['source_bucket','old_key','target_bucket','new_key','category','subcategory','resource_owner','resource_id','disposition','migration_status','confidence','source_exists','target_exists','source_sha256','target_sha256','reference_count','reference_locations','metadata_status','decision_id','blocking_reason','execution_batch'];
const loadCsv = async p => parseCsv(await readFile(p, 'utf8'));
export function assertScope(row) {
  if (row.source_bucket !== '227wiki' || row.target_bucket !== '227wiki' || !row.old_key || /^archive(?:\/|$)/i.test(row.old_key) || /^archive(?:\/|$)/i.test(row.new_key ?? '')) throw new Error('Outside primary non-Archive scope');
  if (row.new_key && !/^(?:members|music|events|programs|site|media)\/[a-z0-9/.-]+$/.test(row.new_key) && row.new_key !== row.old_key) throw new Error('Invalid target namespace');
  if (row.new_key && row.new_key !== row.old_key && (row.new_key.includes('..') || path.posix.extname(row.new_key) !== path.posix.extname(row.old_key))) throw new Error('Unsafe target or changed extension');
  if(row.old_key.split('/').some(p=>p==='.'||p==='..'))throw new Error('Unsafe source key');
}
export function canPreserve(meta) {
  return meta && Object.keys(meta.http_metadata ?? {}).every(k => k === 'contentType') && Boolean(meta.http_metadata?.contentType) && Object.keys(meta.custom_metadata ?? {}).length === 0 && meta.storage_class === 'Standard';
}
export async function prepare() {
  const draft = await loadCsv(path.join(root, 'migration/mapping/proposed-object-key-mapping.csv'));
  const historical = new Map((await loadCsv(path.join(root,'migration/inventory/227wiki.csv'))).filter(r=>!r.key.startsWith('archive/')).map(r=>[r.key,r]));
  const checks = JSON.parse(await readFile(path.join(dir, 'current-state/prefix-checks.json'), 'utf8'));
  const live = new Map(Object.values(checks).flatMap(p=>p.objects).map(o=>[o.key,o]));
  const scope = draft.filter(r=>r.source_bucket==='227wiki'&&!r.old_key.startsWith('archive/'));
  const scoped = [], ready = [];
  for (const r of scope) {
    const src=live.get(r.old_key), dst=live.get(r.proposed_new_key), old=historical.get(r.old_key);
    const row={source_bucket:'227wiki',old_key:r.old_key,target_bucket:'227wiki',new_key:r.proposed_new_key,category:r.category,subcategory:r.subcategory,resource_owner:r.resource_owner,resource_id:r.resource_id,disposition:r.disposition,migration_status:'REVIEW_REQUIRED',confidence:r.confidence,source_exists:Boolean(src),target_exists:Boolean(dst),source_sha256:'',target_sha256:'',reference_count:r.reference_count,reference_locations:r.reference_locations,metadata_status:src?'LIVE_METADATA_CAPTURED':'SOURCE_MISSING',decision_id:r.decision_id,blocking_reason:'Identity/version/role unresolved; no write authorized for this row',execution_batch:''};
    assertScope(row);
    if(r.disposition==='KEEP_EXISTING'){row.migration_status='KEEP_EXISTING';row.blocking_reason='';}
    else if(r.disposition==='PROPOSED_REKEY'){
      if(!src){row.migration_status='BLOCKED';row.blocking_reason='SOURCE_MISSING';}
      else if(src.etag!==old.etag||String(src.size)!==old.size){row.migration_status='BLOCKED';row.blocking_reason='SOURCE_CHANGED_SINCE_EVIDENCE';}
      else if(!canPreserve(src)){row.migration_status='BLOCKED';row.blocking_reason='METADATA_NOT_PRESERVABLE_BY_CONNECTED_TRANSPORT';}
      else if(!r.resource_id||!Number(r.reference_count)){row.migration_status='REVIEW_REQUIRED';row.blocking_reason='NO_CONFIRMED_RUNTIME_FIELD';}
      else {
        for(const location of JSON.parse(r.reference_locations)){
          const match=location.match(/^(.*):(\d+):(\d+)$/);if(!match)throw Error('Invalid reference location');
          const line=(await readFile(path.join(root,match[1]),'utf8')).split(/\r?\n/)[Number(match[2])-1];
          if(!line?.includes(r.old_key))throw Error('Runtime reference drift: '+location);
        }
        if(dst){row.migration_status='BLOCKED';row.blocking_reason='EXISTING_TARGET_REQUIRES_READ_ONLY_SHA256_VERIFICATION';}
        else {row.migration_status='READY';row.blocking_reason='';row.metadata_status='PRESERVABLE_CONTENT_TYPE_ONLY_CUSTOM_EMPTY_STANDARD';row.execution_batch='B'+String(Math.floor(ready.length/10)+1).padStart(2,'0');ready.push({...row,source_metadata:src});}
      }
    }
    scoped.push(row);
  }
  await mkdir(dir,{recursive:true});
  await writeFile(path.join(root,'migration/mapping/primary-non-archive-mapping.csv'),csv(scoped,fields),{flag:'wx'});
  await writeFile(finalPath,csv(scoped,fields),{flag:'wx'});
  await writeFile(path.join(dir,'ready-objects.json'),JSON.stringify(ready,null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify({considered:scoped.length,ready:ready.length,review:scoped.filter(r=>r.migration_status==='REVIEW_REQUIRED').length,keep:scoped.filter(r=>r.migration_status==='KEEP_EXISTING').length,blocked:scoped.filter(r=>r.migration_status==='BLOCKED').length}));
}

// This function is serialized for the authorized Cloudflare connection. It has no credential values.
export async function remoteCopy(batch) {
  const api='/accounts/'+accountId+'/r2/buckets/227wiki/objects';
  const clean=k=>typeof k==='string'&&k.length&&!/^archive(?:\/|$)/i.test(k)&&!k.split('/').some(x=>x==='.'||x==='..');
  const encoded=k=>k.split('/').map(encodeURIComponent).join('/');
  const sorted=x=>JSON.stringify(Object.fromEntries(Object.entries(x??{}).sort(([a],[b])=>a.localeCompare(b))));
  const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
  const read=async options=>{
    for(let attempt=0;attempt<4;attempt++)try{return await cloudflare.request({...options,method:'GET'});}catch(error){
      if(attempt===3||!/(429|5\d\d|timeout|network)/i.test(error.message))throw error;
      await new Promise(r=>setTimeout(r,1000*2**attempt));
    }
  };
  const meta=async key=>{
    let cursor;const seen=new Set();
    for(let i=0;i<100;i++){
      const p=await read({path:api,query:{prefix:key,per_page:1000,...(cursor?{cursor}:{})}});
      if(!p.success||!Array.isArray(p.result))throw Error('Invalid metadata listing');
      const found=p.result.find(o=>o.key===key);if(found)return found;
      if(p.result_info?.is_truncated!==true)return null;
      const next=p.result_info.cursor;if(!next||seen.has(next))throw Error('Invalid metadata cursor');seen.add(next);cursor=next;
    }
    throw Error('Metadata pagination exceeded');
  };
  const metadataEqual=(a,b)=>sorted(a.http_metadata)===sorted(b.http_metadata)&&sorted(a.custom_metadata)===sorted(b.custom_metadata)&&a.storage_class===b.storage_class;
  const preserve=m=>Object.keys(m.http_metadata??{}).every(k=>k==='contentType')&&m.http_metadata?.contentType&&Object.keys(m.custom_metadata??{}).length===0&&m.storage_class==='Standard';
  const formatOK=(key,bytes)=>{
    const ext=key.split('.').at(-1).toLowerCase();
    if(['jpg','jpeg'].includes(ext))return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
    if(ext==='png')return bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71;
    if(ext==='webp')return String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP';
    if(['mp4','m4a'].includes(ext))return String.fromCharCode(...bytes.slice(4,8))==='ftyp';
    if(ext==='mp3')return String.fromCharCode(...bytes.slice(0,3))==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224);
    return false;
  };
  const results=[];let cursor=0;
  const worker=async()=>{
    while(cursor<batch.length){
      const job=batch[cursor++];
      const r={old_key:job.old_key,new_key:job.new_key,bucket:'227wiki',batch:job.execution_batch,started_at:new Date().toISOString(),migration_status:'BLOCKED',operation:'NONE',put_attempted:false,put_performed:false,source_sha256:'',target_sha256:'',metadata_status:'NOT_VERIFIED',source_preserved:false};
      try{
        if(job.migration_status!=='READY'||job.source_bucket!=='227wiki'||job.target_bucket!=='227wiki'||!clean(job.old_key)||!clean(job.new_key)||!job.new_key.startsWith(job.category==='Music'?'music/':job.category==='Events'?'events/':'members/')||job.old_key===job.new_key)throw Error('Execution scope rejected');
        const before=await meta(job.old_key),expected=job.source_metadata;
        if(!before||before.etag!==expected.etag||before.size!==expected.size||before.last_modified!==expected.last_modified||!metadataEqual(before,expected))throw Error('SOURCE_STATE_DRIFT');
        if(!preserve(before))throw Error('METADATA_UNSUPPORTED');
        const source=await read({path:api+'/'+encoded(job.old_key)});
        if(!(source instanceof Uint8Array)||source.byteLength!==before.size)throw Error('SOURCE_BODY_INVALID');
        r.source_sha256=await digest(source);r.source_size=source.byteLength;r.source_metadata=before;
        if(!formatOK(job.old_key,source)){r.migration_status='REVIEW_REQUIRED';throw Error('SOURCE_FORMAT_EXTENSION_MISMATCH');}
        const [after,target]=await Promise.all([meta(job.old_key),meta(job.new_key)]);
        if(!after||after.etag!==before.etag||after.last_modified!==before.last_modified||!metadataEqual(after,before))throw Error('SOURCE_CHANGED_DURING_READ');
        if(target){
          const existing=await read({path:api+'/'+encoded(job.new_key)});
          if(!(existing instanceof Uint8Array))throw Error('TARGET_BODY_INVALID');
          r.target_sha256=await digest(existing);r.target_metadata=target;
          if(r.target_sha256!==r.source_sha256||!metadataEqual(before,target))throw Error('TARGET_COLLISION_CONTENT_OR_METADATA');
          r.operation='REUSE_VERIFIED';
        }else{
          r.put_attempted=true;r.operation='COPY_GET_PUT';
          const uploaded=await cloudflare.request({method:'PUT',path:api+'/'+encoded(job.new_key),body:source,contentType:before.http_metadata.contentType});
          if(!uploaded.success)throw Error('UPLOAD_FAILED');r.put_performed=true;
          const [targetBytes,targetMeta]=await Promise.all([read({path:api+'/'+encoded(job.new_key)}),meta(job.new_key)]);
          if(!(targetBytes instanceof Uint8Array)||!targetMeta||targetMeta.key!==job.new_key)throw Error('DESTINATION_VERIFICATION_MISSING');
          r.target_sha256=await digest(targetBytes);r.target_metadata=targetMeta;
          if(r.target_sha256!==r.source_sha256)throw Error('SHA256_MISMATCH');
          if(!metadataEqual(before,targetMeta))throw Error('METADATA_MISMATCH');
        }
        const finalSource=await meta(job.old_key);
        if(!finalSource||finalSource.etag!==before.etag||finalSource.last_modified!==before.last_modified||!metadataEqual(finalSource,before))throw Error('SOURCE_POSTCHECK_DRIFT');
        r.source_preserved=true;r.metadata_status='VERIFIED_MATCH';r.migration_status='COMPLETED';r.error='';
      }catch(error){r.error=error.message;}
      r.finished_at=new Date().toISOString();results.push(r);
    }
  };
  await Promise.all([worker(),worker(),worker(),worker()]);
  return {bucket:'227wiki',results};
}

export async function code(batchName, limit) {
  const final=await loadCsv(finalPath);
  const pending=new Set(final.filter(r=>r.migration_status==='READY'&&r.execution_batch===batchName).map(r=>r.old_key));
  let ready=JSON.parse(await readFile(path.join(dir,'ready-objects.json'),'utf8')).filter(r=>pending.has(r.old_key));
  if(limit)ready=ready.slice(0,Number(limit));
  console.log(`async () => { const run = ${remoteCopy.toString()}; return run(${JSON.stringify(ready)}); }`);
}

export async function record(input) {
  const data=JSON.parse(await readFile(input,'utf8'));if(data.bucket!=='227wiki')throw Error('Invalid result bucket');
  const final=await loadCsv(finalPath),index=new Map(final.map(r=>[r.old_key,r]));
  await mkdir(path.join(dir,'batches'),{recursive:true});
  const id=Date.now()+'-'+Math.random().toString(16).slice(2,8);
  await writeFile(path.join(dir,'batches',id+'.json'),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
  for(const result of data.results){
    const row=index.get(result.old_key);if(!row||row.new_key!==result.new_key)throw Error('Unplanned result');assertScope(row);
    if(result.migration_status==='COMPLETED'&&(!/^[a-f0-9]{64}$/.test(result.source_sha256)||result.source_sha256!==result.target_sha256||result.metadata_status!=='VERIFIED_MATCH'||!result.source_preserved))throw Error('Incomplete verification');
    Object.assign(row,{migration_status:result.migration_status,source_sha256:result.source_sha256,target_sha256:result.target_sha256,target_exists:Boolean(result.target_metadata),metadata_status:result.metadata_status,blocking_reason:result.error??''});
    await appendFile(path.join(dir,'copy-journal.jsonl'),JSON.stringify(result)+'\n');
  }
  await writeFile(finalPath,csv(final,fields));
  const records=(await readFile(path.join(dir,'copy-journal.jsonl'),'utf8')).trim().split('\n').filter(Boolean).map(JSON.parse);
  const logFields=['batch','bucket','old_key','new_key','migration_status','operation','put_attempted','put_performed','source_sha256','target_sha256','metadata_status','source_preserved','started_at','finished_at','error'];
  await writeFile(path.join(dir,'copy-log.csv'),csv(records,logFields));
  await writeFile(path.join(dir,'failed-objects.csv'),csv(records.filter(r=>r.migration_status!=='COMPLETED'),logFields));
  console.log(JSON.stringify({recorded:data.results.length,completed:final.filter(r=>r.migration_status==='COMPLETED').length,ready:final.filter(r=>r.migration_status==='READY').length,failed:data.results.filter(r=>r.migration_status!=='COMPLETED').map(r=>({key:r.old_key,error:r.error}))}));
}

export async function applyReferences() {
  const final=await loadCsv(finalPath);
  if(final.some(r=>r.migration_status==='READY'))throw Error('Finish execution batches before applying references');
  const completed=new Map(final.filter(r=>r.migration_status==='COMPLETED').map(r=>[r.old_key,r]));
  for(const row of completed.values()){
    assertScope(row);
    if(row.source_sha256!==row.target_sha256||row.metadata_status!=='VERIFIED_MATCH')throw Error('Unverified completed row');
  }
  const refs=(await loadCsv(path.join(root,'migration/reports/astro-references.csv'))).filter(r=>r.bucket==='227wiki'&&r.scope==='RUNTIME_SOURCE'&&r.reference_status==='CONFIRMED'&&completed.has(r.old_key));
  const files=new Map(),changes=[];
  for(const ref of refs){
    if(!ref.source_file.startsWith('src/')||ref.old_key.startsWith('archive/'))throw Error('Reference outside runtime scope');
    if(!files.has(ref.source_file))files.set(ref.source_file,{before:await readFile(path.join(root,ref.source_file),'utf8'),refs:[]});
    files.get(ref.source_file).refs.push(ref);
  }
  const backups=path.join(dir,'source-before');
  const save=async(name,before,after)=>{
    const backup=path.join(backups,name);await mkdir(path.dirname(backup),{recursive:true});
    await writeFile(backup,before,{flag:'wx'});await writeFile(path.join(root,name),after);
    return {file:name,before_sha256:createHash('sha256').update(before).digest('hex'),after_sha256:createHash('sha256').update(after).digest('hex')};
  };
  const fileHashes=[];
  for(const [name,entry] of files){
    const lines=entry.before.split('\n');
    const ordered=entry.refs.sort((a,b)=>Number(b.line_number)-Number(a.line_number)||Number(b.column_number)-Number(a.column_number));
    for(const ref of ordered){
      const i=Number(ref.line_number)-1,start=Number(ref.column_number)-1,value=ref.reference_value,newKey=completed.get(ref.old_key).new_key;
      if(lines[i].slice(start,start+value.length)!==value)throw Error('Reference range drift: '+name+':'+ref.line_number);
      let replacement;
      if(value===ref.old_key)replacement=newKey;
      else{
        const url=new URL(value);
        if(url.hostname!=='res.227wiki.eu.org'||decodeURIComponent(url.pathname.slice(1))!==ref.old_key)throw Error('External or mismatched reference');
        replacement=value.replace(ref.old_key,newKey);
      }
      lines[i]=lines[i].slice(0,start)+replacement+lines[i].slice(start+value.length);
      changes.push({source_file:name,line_number:ref.line_number,old_key:ref.old_key,new_key:newKey,reference_type:ref.reference_type});
    }
    fileHashes.push(await save(name,entry.before,lines.join('\n')));
  }
  const avatars=[...completed.values()].filter(r=>r.subcategory==='profile/avatars');
  const sets={};
  for(const row of avatars){
    const match=row.old_key.match(/^photo\/avatar\/([^/]+)\/([^/]+)\.jpg$/);if(!match)throw Error('Unexpected avatar source');
    (sets[match[1]]??={})[match[2]]=row.new_key;
  }
  if(avatars.length){
    const name='src/config/member-avatars.ts',before=await readFile(path.join(root,name),'utf8');
    if(before.includes('pathsBySet'))throw Error('Avatar config already mapped; inspect resume state');
    const after=before.replace('  overrides: Readonly<Record<string, string>>;','  overrides: Readonly<Record<string, string>>;\n  pathsBySet?: Readonly<Record<string, Readonly<Record<string, string>>>>;').replace('  overrides: {},','  overrides: {},\n  pathsBySet: '+JSON.stringify(sets,null,2).split('\n').map((l,i)=>i?'  '+l:l).join('\n')+',');
    if(after===before)throw Error('Avatar config insertion failed');fileHashes.push(await save(name,before,after));
    const helper='src/lib/member-avatars.ts',old=await readFile(path.join(root,helper),'utf8');
    const next=old.replace('  return `photo/avatar/${folder}/${member.id}.jpg`;','  return config.pathsBySet?.[folder]?.[member.id] ?? `photo/avatar/${folder}/${member.id}.jpg`;');
    if(next===old)throw Error('Avatar helper insertion failed');fileHashes.push(await save(helper,old,next));
  }
  await writeFile(path.join(dir,'reference-changes.csv'),csv(changes,['source_file','line_number','old_key','new_key','reference_type']),{flag:'wx'});
  await writeFile(path.join(dir,'reference-validation.json'),JSON.stringify({reference_occurrences:changes.length,avatar_bindings:avatars.length,files:fileHashes},null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify({occurrences:changes.length,avatar_bindings:avatars.length,files:fileHashes.length}));
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [action,...args]=process.argv.slice(2);
  if(action==='prepare')await prepare();else if(action==='code')await code(...args);else if(action==='record')await record(args[0]);else if(action==='apply-references')await applyReferences();else throw Error('Use prepare | code B01 [limit] | record result.json | apply-references');
}
