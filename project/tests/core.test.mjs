import test from 'node:test';
import assert from 'node:assert/strict';
import {renderMarkdown} from '../src/lib/markdown.ts';
import {verificationCode,verificationDigest,verifyDigest} from '../src/lib/verification.ts';
test('Markdown escapes raw HTML',()=>{assert.ok(!renderMarkdown('<script>alert(1)</script>').includes('<script>'));});
test('Markdown rejects executable links',()=>{assert.ok(!renderMarkdown('[x](javascript:alert)').includes('href='));});
test('Markdown renders ordered and unordered lists',()=>{const html=renderMarkdown('1. One\n2. Two\n- Three');assert.match(html,/<ol>/);assert.match(html,/<ul>/);});
test('Markdown preserves code safely',()=>{assert.match(renderMarkdown('~~~'.replaceAll('~','\x60')+'\n<a>\n'+String.fromCharCode(96).repeat(3)),/&lt;a&gt;/);});
test('Verification codes are six digits and bound to contact',()=>{const old=process.env.BLOG_VERIFICATION_SECRET;try{process.env.BLOG_VERIFICATION_SECRET='test-only-secret-not-for-production-123';const code=verificationCode();assert.match(code,/^\d{6}$/);const digest=verificationDigest('a@example.com',code);assert.equal(verifyDigest('a@example.com',code,digest),true);assert.equal(verifyDigest('b@example.com',code,digest),false);}finally{if(old===undefined)delete process.env.BLOG_VERIFICATION_SECRET;else process.env.BLOG_VERIFICATION_SECRET=old;}});
test('Invalid verification digest is rejected',()=>{assert.equal(verifyDigest('a@example.com','123456','bad'),false);});
test('Markdown escapes image attribute injection',()=>{const html=renderMarkdown('![a" onerror="x](https://example.com/a.png)');assert.ok(html.includes('&quot;'));assert.ok(!html.includes('alt="a" onerror="x"'));});

import {validName,saveMedia} from '../src/lib/media.ts';
test('Media names reject traversal',()=>{assert.equal(validName('../secret.png'),false);assert.equal(validName('12345678-1234-1234-1234-123456789abc.png'),true);});
test('Media MIME whitelist rejects inherited object properties',async()=>{await assert.rejects(saveMedia(new ReadableStream(),'constructor',1),/Unsupported/);});
