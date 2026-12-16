import {unlinkSync} from 'node:fs';
import {join} from 'node:path';
import {mediaRoot,validName} from '../../lib/media';
import type {APIRoute} from 'astro';
import {db,safeMedia} from '../../lib/db';
import {authorized,challenge} from '../../lib/admin';
export const POST:APIRoute=async({request,url,redirect})=>{
if(!authorized(request))return challenge();
if(request.headers.get('origin')!==url.origin)return new Response('Forbidden',{status:403});
const n=Number(request.headers.get('content-length'));if(!Number.isSafeInteger(n)||n<1||n>2000000||!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return new Response('Invalid request',{status:400});
const f=await request.formData();const str=(k:string)=>String(f.get(k)||'').trim();const action=str('action'),id=Number(str('id')),category=Number(str('category_id'))||null;
if(!Number.isSafeInteger(id)||id<0||(category!==null&&(!Number.isSafeInteger(category)||category<1)))return new Response('Invalid identifier',{status:400});
const kind=['article','image','video','latest'].includes(str('kind'))?str('kind'):'article';
try{
if(action==='media-delete'){const name=str('name');if(!validName(name))throw Error();const url='/media/'+name;if(db.prepare('SELECT id FROM posts WHERE media_url=? OR instr(body,?)>0 LIMIT 1').get(url,url))return new Response('Media is referenced by content',{status:409});unlinkSync(join(mediaRoot(),name));}
else if(action==='settings-save'){const name=str('site_name').slice(0,100),intro=str('intro').slice(0,500);if(!name)throw Error();db.exec('BEGIN');try{const q=db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value');q.run('site_name',name);q.run('intro',intro);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}}
else if(action==='category-save'){const name=str('name').slice(0,100);if(!name)throw Error();if(id)db.prepare('UPDATE categories SET name=? WHERE id=?').run(name,id);else db.prepare('INSERT INTO categories(name,position) VALUES(?,(SELECT COALESCE(MAX(position),-1)+1 FROM categories))').run(name);}
else if(action==='section-save'){const title=str('title').slice(0,150);if(!title)throw Error();if(id)db.prepare('UPDATE sections SET title=?,kind=?,category_id=?,visible=? WHERE id=?').run(title,kind,category,f.has('visible')?1:0,id);else db.prepare('INSERT INTO sections(title,kind,category_id,position) VALUES(?,?,?,(SELECT COALESCE(MAX(position),-1)+1 FROM sections))').run(title,kind,category);}
else if(action==='post-save'){const title=str('title').slice(0,200),body=String(f.get('body')??'').slice(0,200000),media=safeMedia(str('media_url'));if(!title||kind==='latest'||(str('media_url')&&!media))throw Error();const values=[title,body,category,kind,media,f.has('published')?1:0] as const;if(id)db.prepare('UPDATE posts SET title=?,body=?,category_id=?,kind=?,media_url=?,published=? WHERE id=?').run(...values,id);else db.prepare('INSERT INTO posts(title,body,category_id,kind,media_url,published) VALUES(?,?,?,?,?,?)').run(...values);}
else if(['category-delete','section-delete','post-delete'].includes(action)){const table=action==='category-delete'?'categories':action==='section-delete'?'sections':'posts';db.prepare('DELETE FROM '+table+' WHERE id=?').run(id);}
else if(action==='section-order'||/^(category|section)-(up|down)$/.test(action)){const table=action.startsWith('category')?'categories':'sections';const ids=db.prepare('SELECT id FROM '+table+' ORDER BY position,id').all().map(r=>Number(r.id));let order=ids.slice();if(action==='section-order'){order=str('ids')?str('ids').split(',').map(Number):[];if(order.length!==ids.length||new Set(order).size!==ids.length||order.some(x=>!ids.includes(x)))throw Error();}else{const i=order.indexOf(id),j=i+(action.endsWith('up')?-1:1);if(i>=0&&j>=0&&j<order.length)[order[i],order[j]]=[order[j],order[i]];}db.exec('BEGIN');try{const q=db.prepare('UPDATE '+table+' SET position=? WHERE id=?');order.forEach((x,i)=>q.run(i,x));db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}}
else return new Response('Unknown action',{status:400});
}catch{return new Response('Invalid operation',{status:400});}
return redirect('/admin#'+(action.startsWith('post-')?'posts':action.startsWith('category-')?'categories':action.startsWith('section-')?'sections-panel':action.startsWith('media-')?'media':'settings'),303);
};
