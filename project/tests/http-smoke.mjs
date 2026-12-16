// Run only against an explicitly started local instance. Read-only checks.
import assert from 'node:assert/strict';
const base='http://127.0.0.1:3501';
for(const path of ['/','/about','/?kind=video','/?q=smoke','/account']){const r=await fetch(base+path,{signal:AbortSignal.timeout(10000)});assert.equal(r.status,200,path);assert.match(await r.text(),/<html/i,path);console.log('PASS',path);}
for(const path of ['/post/not-a-number','/media/invalid']){const r=await fetch(base+path,{signal:AbortSignal.timeout(10000)});assert.equal(r.status,404,path);console.log('PASS',path);}
