import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const db = new PGlite();
const a = "11111111-1111-4111-8111-111111111111",
  b = "22222222-2222-4222-8222-222222222222";
await db.exec(
  `create role authenticated;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values ('${a}'),('${b}');create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;`,
);
await db.exec(readFileSync("../database/001_attempts.sql", "utf8"));
await db.exec(
  `set role authenticated;set test.uid='${a}';insert into attempts values ('${a}','${a}','sum-all',true,1);set test.uid='${b}';`,
);
await assert.rejects(
  db.exec(`insert into attempts values ('${b}','${a}','sum-all',true,1)`),
  /row-level security/,
);
const count = async () =>
  (await db.query("select * from attempts")).rows.length;
assert.equal(await count(), 0);
await db.exec(`delete from attempts;set test.uid='${a}'`);
assert.equal(await count(), 1);
await db.exec("delete from attempts");
assert.equal(await count(), 0);
await db.close();
console.log("History isolation and deletion verified");
const quota = new PGlite();
await quota.exec(
  "create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values ('" +
    a +
    "'),('" +
    b +
    "')",
);
await quota.exec(readFileSync("../database/002_limits.sql", "utf8"));
const reserve = async (user, id, limit) =>
  (
    await quota.query("select public.reserve_hint($1,$2,$3,20,10) as ok", [
      user,
      id,
      limit,
    ])
  ).rows[0].ok;
await quota.exec("set role authenticated");
await assert.rejects(reserve(a, a, 1), /permission denied/);
await quota.exec("set role service_role");
assert.equal(await reserve(a, a, 1), true);
assert.equal(await reserve(a, a, 5), false);
assert.equal(await reserve(a, b, 1), false);
assert.equal(await reserve(b, a, 5), true);
assert.equal(await reserve(b, b, 5), false);
await quota.close();
console.log("Quota, roles, duplicates and global budget verified");
const ballots = new PGlite();
await ballots.exec(
  `create role authenticated;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values ('${a}'),('${b}');create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;`,
);
await ballots.exec(readFileSync("../database/003_reviews.sql", "utf8"));
await ballots.exec(`set role authenticated;set test.uid='${a}'`);
const save = (id) =>
  ballots.exec(
    `insert into reviews values ('${id}','v1','sum-all',1,'[{},{}]')`,
  );
await save(a);
await assert.rejects(save(a), /duplicate key/);
await assert.rejects(save(b), /row-level security/);
await ballots.exec(`set test.uid='${b}'`);
assert.equal((await ballots.query("select * from reviews")).rows.length, 0);
await save(b);
await ballots.close();
const combined = new PGlite();
await combined.exec(
  "create role anon; create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select null::uuid$$;",
);
await combined.exec(readFileSync("../database/setup.sql", "utf8"));
assert.equal(
  (
    await combined.query(
      "select * from pg_tables where schemaname='public' and rowsecurity",
    )
  ).rows.length,
  3,
);
await combined.close();
