import test from 'node:test';
import assert from 'node:assert/strict';
import { assertScope, canPreserve, remoteCopy } from '../scripts/r2-migrate.mjs';

test('migration scope rejects Archive, other buckets, traversal and extension changes',()=>{
  const row={source_bucket:'227wiki',target_bucket:'227wiki',old_key:'photo/sally/13th.jpg',new_key:'members/sally/official-photos/singles/13th-single/13th.jpg'};
  assert.doesNotThrow(()=>assertScope(row));
  for(const change of [{source_bucket:'227wiki-res'},{target_bucket:'227wiki-res'},{old_key:'archive/x/a.jpg'},{new_key:'archive/x/a.jpg'},{old_key:'photo/../archive/a.jpg'},{new_key:'members/sally/a.webp'}])assert.throws(()=>assertScope({...row,...change}));
});

test('transport refuses metadata it cannot preserve',()=>{
  const m={http_metadata:{contentType:'image/jpeg'},custom_metadata:{},storage_class:'Standard'};
  assert.ok(canPreserve(m));
  assert.ok(!canPreserve({...m,http_metadata:{...m.http_metadata,cacheControl:'max-age=99'}}));
  assert.ok(!canPreserve({...m,custom_metadata:{author:'someone'}}));
  assert.ok(!canPreserve({...m,storage_class:'InfrequentAccess'}));
});

function fixture({destination,corruptUpload=false,extraMetadata=false,sourceBytes=new Uint8Array([255,216,255,1,2])}={}){
  const old='photo/sally/13th.jpg',key='members/sally/official-photos/singles/13th-single/13th.jpg';
  const metadata={key:old,size:sourceBytes.length,etag:'source-etag',last_modified:'2026-01-01T00:00:00Z',http_metadata:{contentType:'image/jpeg'},custom_metadata:{},storage_class:'Standard'};
  const objects=new Map([[old,{body:sourceBytes,meta:metadata}]]);
  if(destination)objects.set(key,{body:destination,meta:{...metadata,key,size:destination.length}});
  const calls=[];
  globalThis.accountId='test-account';
  globalThis.cloudflare={request:async options=>{
    calls.push(options);assert.ok(options.path.includes('/r2/buckets/227wiki/objects'));
    const prefix='/accounts/test-account/r2/buckets/227wiki/objects';
    if(options.method==='GET'&&options.path===prefix)return {success:true,result:[...objects.values()].filter(x=>x.meta.key.startsWith(options.query.prefix)).map(x=>x.meta)};
    const requested=decodeURIComponent(options.path.slice(prefix.length+1));
    if(options.method==='GET'){assert.ok(objects.has(requested));return objects.get(requested).body;}
    assert.equal(options.method,'PUT');assert.equal(requested,key);assert.equal(options.contentType,'image/jpeg');
    const body=corruptUpload?new Uint8Array([255,216,255,9,9]):options.body;
    objects.set(key,{body,meta:{...metadata,key,size:body.length,http_metadata:{contentType:'image/jpeg',...(extraMetadata?{cacheControl:'unexpected'}:{})},last_modified:'2026-02-01T00:00:00Z'}});
    return {success:true};
  }};
  const job={source_bucket:'227wiki',target_bucket:'227wiki',old_key:old,new_key:key,category:'Members',execution_batch:'TEST',migration_status:'READY',source_metadata:metadata};
  return {job,objects,calls,old,key};
}

test('copy completion requires content and metadata verification and preserves the source',async()=>{
  const f=fixture();const {results:[r]}=await remoteCopy([f.job]);
  assert.equal(r.migration_status,'COMPLETED');assert.equal(r.source_sha256,r.target_sha256);assert.equal(r.source_sha256.length,64);assert.equal(r.metadata_status,'VERIFIED_MATCH');
  assert.equal(f.calls.filter(x=>x.method==='PUT').length,1);assert.ok(f.objects.has(f.old));assert.equal(r.source_preserved,true);
});

test('existing equal target is reused; different content is blocked without overwriting',async()=>{
  let f=fixture({destination:new Uint8Array([255,216,255,1,2])});let r=(await remoteCopy([f.job])).results[0];
  assert.equal(r.migration_status,'COMPLETED');assert.equal(r.operation,'REUSE_VERIFIED');assert.ok(!f.calls.some(x=>x.method==='PUT'));
  f=fixture({destination:new Uint8Array([255,216,255,9,9])});r=(await remoteCopy([f.job])).results[0];
  assert.equal(r.migration_status,'BLOCKED');assert.match(r.error,/TARGET_COLLISION/);assert.ok(!f.calls.some(x=>x.method==='PUT'));
});

test('incorrect destination content/metadata cannot be marked completed or automatically deleted',async()=>{
  for(const settings of [{corruptUpload:true},{extraMetadata:true}]){
    const f=fixture(settings);const r=(await remoteCopy([f.job])).results[0];
    assert.equal(r.migration_status,'BLOCKED');assert.ok(f.objects.has(f.old));assert.ok(f.objects.has(f.key));assert.ok(!f.calls.some(x=>x.method==='DELETE'));
  }
});

test('format mismatch stops the object before any write',async()=>{
  const f=fixture({sourceBytes:new Uint8Array([1,2,3,4,5])});const r=(await remoteCopy([f.job])).results[0];
  assert.equal(r.migration_status,'REVIEW_REQUIRED');assert.ok(!f.calls.some(x=>x.method==='PUT'));
});
