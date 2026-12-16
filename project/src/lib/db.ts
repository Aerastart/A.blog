import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {dirname,isAbsolute} from 'node:path';
const path=process.env.BLOG_DB_PATH;
if(!path || !isAbsolute(path)) throw new Error('BLOG_DB_PATH must be an absolute external path');
mkdirSync(dirname(path),{recursive:true});
export const db=new DatabaseSync(path);
db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY,name TEXT NOT NULL UNIQUE,position INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY,title TEXT NOT NULL,body TEXT NOT NULL DEFAULT '',category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,kind TEXT NOT NULL DEFAULT 'article',media_url TEXT NOT NULL DEFAULT '',published INTEGER NOT NULL DEFAULT 0,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sections(id INTEGER PRIMARY KEY,title TEXT NOT NULL,kind TEXT NOT NULL DEFAULT 'latest',category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,position INTEGER NOT NULL DEFAULT 0,visible INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
INSERT OR IGNORE INTO settings VALUES('site_name','A.Blog');
INSERT OR IGNORE INTO settings VALUES('intro','记录生活，分享思考。');
INSERT OR IGNORE INTO settings VALUES('initialized','0');`);
if(db.prepare("SELECT value FROM settings WHERE key='initialized'").get()?.value==='0'){
 db.exec("BEGIN; INSERT INTO sections(title,kind,position) VALUES('最新文章','latest',0); UPDATE settings SET value='1' WHERE key='initialized'; COMMIT;");
}
export function setting(key:string){return String(db.prepare('SELECT value FROM settings WHERE key=?').get(key)?.value??'');}
export function safeMedia(value:string){if(/^\/media\/[0-9a-f-]{36}\.(jpg|png|webp|gif|mp4|webm)$/.test(value))return value;try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}}
