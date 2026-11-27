import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'prisma/schema.prisma');
const original = fs.readFileSync(file, 'utf8');
const extra = fs.readFileSync(path.join(root, 'schema/user-management.prisma'), 'utf8');
let source = original;
if (!/^model SalesReport\s*\{/m.test(source)) throw Error('Install the tested daily-sales package first. No files changed.');
const definitions = [...extra.matchAll(/^(model|enum) (\w+)\s*\{([\s\S]*?)^\}/gm)];
if (definitions.length !== 1 || (extra.match(/\{/g) ?? []).length !== (extra.match(/\}/g) ?? []).length) throw Error("Incomplete user-management schema fragment. No files changed.");
const present = definitions.filter(([, kind, name]) => new RegExp('^' + kind + ' ' + name + '\\s*\\{', 'm').test(source));
if (present.length && present.length !== definitions.length) throw Error('Partial user-management schema found. No files changed.');
const normalize = value => value.trim().replace(/\s+/g, ' ');
for (const [, kind, name, expected] of present) {
    const body = new RegExp('^' + kind + ' ' + name + '\\s*\\{([\\s\\S]*?)^\\}', 'm').exec(source)[1];
    const lines = body.split(/\r?\n/).map(normalize).filter(Boolean);
    for (const line of expected.split(/\r?\n/).map(normalize).filter(Boolean)) if (!lines.includes(line)) throw Error('Conflicting ' + name + ' definition. No files changed.');
}
const additions = {
    User: ['authVersion Int @default(1)', 'managementVersion Int @default(1)', 'mustChangePassword Boolean @default(false)', 'adminHistory UserAdminEvent[] @relation("UserAdminTarget")', 'adminActions UserAdminEvent[] @relation("UserAdminActor")'],
};
for (const [name, fields] of Object.entries(additions)) {
    const pattern = new RegExp('(^model ' + name + '\\s*\\{)([\\s\\S]*?)(^\\})', 'm');
    if (!pattern.test(source)) throw Error('Missing ' + name + '. No files changed.');
    source = source.replace(pattern, (_, opening, body, closing) => {
        const lines = body.split(/\r?\n/), missing = [];
        for (const field of fields) {
            const existing = lines.find(line => field.startsWith('@@') ? normalize(line) === field : new RegExp('^\\s*' + field.split(' ')[0] + '\\s').test(line));
            if (existing && normalize(existing) !== field) throw Error('Conflicting ' + name + '.' + field.split(' ')[0] + '. No files changed.');
            if (!existing) missing.push('  ' + field);
        }
        return opening + body + (missing.length ? '\n' + missing.join('\n') + '\n' : '') + closing;
    });
}
if (!present.length) source += '\n\n' + extra + '\n';
for (const name of ['UserAdminTarget', 'UserAdminActor']) {
    if ((source.match(new RegExp('@relation\\("' + name + '"', 'g')) ?? []).length !== 2) throw Error('Incomplete relation pair: ' + name + '. No files changed.');
}
if (source === original) { console.log('User management schema already installed.'); process.exit(0); }
if (process.argv.includes('--check')) { console.log('User management schema can be installed. No files changed.'); process.exit(0); }
const backup = file + '.before-user-management.bak';
if (!fs.existsSync(backup)) fs.writeFileSync(backup, original, { flag: 'wx' });
fs.writeFileSync(file, source);
console.log('User account fields and audit relations added. Prior schema preserved. Database not modified.');
