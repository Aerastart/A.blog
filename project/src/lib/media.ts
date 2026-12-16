import {mkdir,writeFile} from 'node:fs/promises';
import {isAbsolute,join} from 'node:path';
import {randomUUID} from 'node:crypto';
export const types:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','video/webm':'webm'};
export function mediaRoot(){const p=process.env.BLOG_MEDIA_PATH;if(!p||!isAbsolute(p))throw Error('BLOG_MEDIA_PATH required');return p;}
export function validName(s:string){return /^[0-9a-f-]{36}\.(jpg|png|webp|gif|mp4|webm)$/.test(s);}
export async function saveMedia(file:File){const ext=types[file.type];if(!ext||!file.size||file.size>50*1024*1024)throw Error('Unsupported media or size');const b=Buffer.from(await file.arrayBuffer());const ok=ext==='jpg'?b[0]===255&&b[1]===216:ext==='png'?b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):ext==='gif'?/^GIF8[79]a$/.test(b.subarray(0,6).toString()):ext==='webp'?b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP':ext==='mp4'?b.toString('ascii',4,8)==='ftyp':b.subarray(0,4).equals(Buffer.from([26,69,223,163]));if(!ok)throw Error('Invalid media signature');const root=mediaRoot();await mkdir(root,{recursive:true});const name=randomUUID()+'.'+ext;await writeFile(join(root,name),b,{flag:'wx'});return '/media/'+name;}
