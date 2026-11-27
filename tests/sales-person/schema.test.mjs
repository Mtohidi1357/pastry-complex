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
    const before = /assignedToId\s+String\?/.test((/model SalesReport\s*\{([\s\S]*?)^\}/m.exec(current)??[])[1]??'') ? fs.readFileSync(path.join(root, 'prisma/schema.prisma.before-sales-person.bak'), 'utf8') : current;
    fs.writeFileSync(path.join(dir, 'prisma/schema.prisma'), before);
    for (const name of ['scripts/install-sales-person.mjs']) fs.copyFileSync(path.join(root, name), path.join(dir, name));
    return { dir, before, file: path.join(dir, 'prisma/schema.prisma'), run: (...args) => spawnSync(process.execPath, [path.join(dir, 'scripts/install-sales-person.mjs'), ...args], { encoding: 'utf8' }) };
}
test('installer dry-run preserves schema; installation repeatable and named relation pairs complete', () => {
 const f = fixture(); try {
  assert.equal(f.run('--check').status, 0); assert.equal(fs.readFileSync(f.file, 'utf8'), f.before); assert.equal(fs.existsSync(f.file + '.before-sales-person.bak'), false);
  assert.equal(f.run().status, 0); const installed = fs.readFileSync(f.file, 'utf8');
  for (const name of ['SalesAssignee']) assert.equal((installed.match(new RegExp('@relation\\("'+name+'"','g')) ?? []).length, 2, name);
  assert.equal(f.run().status, 0); assert.equal(fs.readFileSync(f.file, 'utf8'), installed); assert.equal(fs.readFileSync(f.file + '.before-sales-person.bak', 'utf8'), f.before);
  assert.match(installed, /assignedToId\s+String\?/); assert.match(installed, /model SalesReport \{/); assert.doesNotMatch(installed, /returnsReturnsed|ReturnReturnser/);
 } finally { fs.rmSync(f.dir, { recursive: true, force: true }); }
});
test('conflicting assignment field is rejected before writes',()=>{const f=fixture();try{const source=f.before.replace('model SalesReport {','model SalesReport {\n assignedToId Int\n');fs.writeFileSync(f.file,source);assert.notEqual(f.run().status,0);assert.equal(fs.readFileSync(f.file,'utf8'),source);}finally{fs.rmSync(f.dir,{recursive:true,force:true});}});
test('migration creates role without touching existing IDs or dropping history',()=>{const sql=fs.readFileSync(path.join(root,'prisma/migrations/20261127000100_sales_person/migration.sql'),'utf8');assert.match(sql,/INSERT INTO `roles`/);assert.match(sql,/WHERE NOT EXISTS/);assert.match(sql,/ADD COLUMN `assignedToId` VARCHAR\(191\) NULL/);assert.doesNotMatch(sql,/^\s*(DELETE|DROP|TRUNCATE|UPDATE)\b/im);});
