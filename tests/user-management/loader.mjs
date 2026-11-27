import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { createHash } from 'node:crypto';

const root = new URL('../../', import.meta.url);
export class AppError extends Error { constructor(code, message, status = 400) { super(message); Object.assign(this, { code, status }); } }
export class PermissionDeniedError extends AppError { constructor(message) { super('PERMISSION_DENIED', message, 403); } }
const chain = new Proxy(function () {}, { get: () => chain, apply: () => chain });
const codes = { VALIDATION_ERROR: 'VALIDATION_ERROR', NOT_FOUND: 'NOT_FOUND', EDIT_LEASE_CONFLICT: 'EDIT_LEASE_CONFLICT' };
export class AuthenticationError extends AppError { constructor(message) { super('AUTHENTICATION_ERROR', message, 401); } }
const common = { '@/errors/AuthenticationError': { AuthenticationError }, '@/errors/AppError': { AppError }, '@/errors/PermissionDeniedError': { PermissionDeniedError }, '@/types/api': { ApiErrorCode: codes }, 'node:crypto': { createHash }, zod: { z: chain }, '@/lib/listVisibility': { showFinishedQuery: chain } };
export async function load(file, mocks = {}) {
    const testModule = new vm.SourceTextModule(stripTypeScriptTypes(readFileSync(new URL(file, root), 'utf8'), { mode: 'transform' }), { identifier: file });
    await testModule.link(name => { const values = mocks[name] ?? common[name]; if (!values) throw new Error('Missing mock: ' + name + ' in ' + file); return new vm.SyntheticModule(Object.keys(values), function () { for (const [key, value] of Object.entries(values)) this.setExport(key, value); }); });
    await testModule.evaluate(); return testModule.namespace;
}
