import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = fileURLToPath(new URL('../../', import.meta.url));
function fixture() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pastry-sales-'));
    for (const name of ['scripts', 'schema', 'prisma']) fs.mkdirSync(path.join(dir, name));
    const current = fs.readFileSync(path.join(root, 'prisma/schema.prisma'), 'utf8');
    const before = /^model UserAdminEvent\s*\{/m.test(current) ? fs.readFileSync(path.join(root, 'prisma/schema.prisma.before-user-management.bak'), 'utf8') : current;
    fs.writeFileSync(path.join(dir, 'prisma/schema.prisma'), before);
    for (const name of ['scripts/install-user-management.mjs', 'schema/user-management.prisma']) fs.copyFileSync(path.join(root, name), path.join(dir, name));
    return { dir, before, file: path.join(dir, 'prisma/schema.prisma'), run: (...args) => spawnSync(process.execPath, [path.join(dir, 'scripts/install-user-management.mjs'), ...args], { encoding: 'utf8' }) };
}
test('installer dry-run preserves schema; installation repeatable and named relation pairs complete', () => {
 const f = fixture(); try {
  assert.equal(f.run('--check').status, 0); assert.equal(fs.readFileSync(f.file, 'utf8'), f.before); assert.equal(fs.existsSync(f.file + '.before-user-management.bak'), false);
  assert.equal(f.run().status, 0); const installed = fs.readFileSync(f.file, 'utf8');
  for (const name of ['UserAdminTarget','UserAdminActor']) assert.equal((installed.match(new RegExp('@relation\\("'+name+'"','g')) ?? []).length, 2, name);
  assert.equal(f.run().status, 0); assert.equal(fs.readFileSync(f.file, 'utf8'), installed); assert.equal(fs.readFileSync(f.file + '.before-user-management.bak', 'utf8'), f.before);
  assert.match(installed, /authVersion\s+Int\s+@default\(1\)/); assert.match(installed, /model SalesReport \{/); assert.doesNotMatch(installed, /returnsReturnsed|ReturnReturnser/);
 } finally { fs.rmSync(f.dir, { recursive: true, force: true }); }
});
for (const variant of ['conflicting field','conflicting model']) test('installer rejects '+variant+' without writing', () => {
 const f=fixture();try {
  const source=variant==='conflicting field'?f.before.replace('model User {','model User {\n authVersion String\n'):f.before+'\nmodel UserAdminEvent {\n id String @id\n}\n';
  fs.writeFileSync(f.file,source);assert.notEqual(f.run().status,0);assert.equal(fs.readFileSync(f.file,'utf8'),source);
 }finally{fs.rmSync(f.dir,{recursive:true,force:true});}
});
test('additive migration keeps IDs/password hashes untouched and adds audit foreign keys',()=>{
 const sql=fs.readFileSync(path.join(root,'prisma/migrations/20261119000100_user_management/migration.sql'),'utf8');
 assert.equal((sql.match(/CREATE TABLE/g)??[]).length,1);assert.match(sql,/ADD COLUMN `authVersion` INTEGER NOT NULL DEFAULT 1/);assert.match(sql,/FOREIGN KEY \(`actorId`\) REFERENCES `users`/);assert.doesNotMatch(sql,/^\s*(INSERT|UPDATE|DELETE|DROP|TRUNCATE)\b/im);assert.doesNotMatch(sql,/MODIFY.*(passwordHash|`id`)/);
});
