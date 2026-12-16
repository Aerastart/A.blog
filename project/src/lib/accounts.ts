import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto';
import {db} from './db';
export function accountSchema(){if(process.env.BLOG_ACCOUNT_SCHEMA_INIT!=='1')throw Error('Explicit schema initialization required');db.exec("CREATE TABLE IF NOT EXISTS accounts(id INTEGER PRIMARY KEY, contact TEXT UNIQUE NOT NULL, channel TEXT NOT NULL, password TEXT NOT NULL, verified INTEGER NOT NULL DEFAULT 0); CREATE TABLE IF NOT EXISTS account_sessions(token_hash TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, expires INTEGER NOT NULL);");}
export function hashPassword(password:string){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex');}
export function checkPassword(password:string,stored:string){const [salt,hash]=stored.split(':');if(!salt||!hash||!/^[a-f0-9]{128}$/.test(hash))return false;return timingSafeEqual(Buffer.from(hash,'hex'),scryptSync(password,salt,64));}
export function tokenHash(token:string){return createHash('sha256').update(token).digest('hex');}
export function newSession(id:number){const token=randomBytes(32).toString('hex');db.prepare('DELETE FROM account_sessions WHERE expires<=?').run(Date.now());db.prepare('INSERT INTO account_sessions VALUES(?,?,?)').run(tokenHash(token),id,Date.now()+86400000*7);return token;}
export function normalizeContact(channel:string,value:string){const v=value.trim();return channel==='email'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)&&v.length<=254?v.toLowerCase():channel==='phone'&&/^\+[1-9]\d{7,14}$/.test(v)?v:'';}
