import {PGlite} from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const db=new PGlite()
const a='11111111-1111-4111-8111-111111111111', b='22222222-2222-4222-8222-222222222222'
await db.exec(`create role authenticated;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values ('${a}'),('${b}');create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;`)
await db.exec(readFileSync('../database/001_attempts.sql','utf8'))
await db.exec(`set role authenticated;set test.uid='${a}';insert into attempts values ('${a}','${a}','sum-all',true,1);set test.uid='${b}';`)
await assert.rejects(db.exec(`insert into attempts values ('${b}','${a}','sum-all',true,1)`),/row-level security/)
const count=async()=> (await db.query('select * from attempts')).rows.length
assert.equal(await count(),0)
await db.exec(`delete from attempts;set test.uid='${a}'`)
assert.equal(await count(),1)
await db.exec('delete from attempts')
assert.equal(await count(),0)
await db.close()
console.log('History isolation and deletion verified')
