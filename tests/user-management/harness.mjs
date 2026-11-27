import { load } from './loader.mjs';
export const admin = { id: 'admin1', username: 'admin', roleCode: 'ADMIN', branchId: 'BR01', authVersion: 1 };
export const otherAdmin = { id: 'admin2', username: 'admin2', roleCode: 'ADMIN', branchId: 'BR01', authVersion: 1 };
export const inv = { id: 'inv1', username: 'inventory', roleCode: 'INV', branchId: 'BR01', authVersion: 1 };
const copy = x => x == null ? x : structuredClone(x);
function match(row, where = {}) {
 return row && Object.entries(where).every(([key, value]) => {
  if (value === undefined) return true;
  if (key === 'OR') return value.some(item => match(row, item));
  if (value && typeof value === 'object' && !(value instanceof Date)) {
   if ('is' in value) return match(row[key], value.is);
   if ('in' in value) return value.in.includes(row[key]);
   if ('notIn' in value) return !value.notIn.includes(row[key]);
   if ('not' in value) return row[key] !== value.not;
   if ('gt' in value) return row[key] > value.gt;
   if ('contains' in value) return String(row[key]).toLowerCase().includes(value.contains.toLowerCase());
  }
  if (value === null) return row[key] == null;
  return key === 'username' && typeof value === 'string' ? row[key]?.toLowerCase() === value.toLowerCase() : row[key] === value;
 });
}
function project(row, select) { if (!row) return null; if (!select) return copy(row); const result = {}; for (const [key, value] of Object.entries(select)) if (value === true) result[key] = copy(row[key]); else if (value?.select) result[key] = project(row[key], value.select); return result; }
export async function fixture() {
 let serial = 10, tail = Promise.resolve();
 const state = { now: new Date('2030-01-01T00:00:00Z'), users: [], events: [], stockLeases: [], requestLeases: [], failAudit: false,
  roles: ['ADMIN','INV','BM','WM','SP'].map(code => ({ id: code, code, name: code, displayName: code })),
  branches: ['BR01','BR02','WS01'].map(id => ({ id, code: id, name: id, displayName: id, type: id.startsWith('WS') ? 'BAKERY' : 'SALES', isActive: true })),
  dailyRequest: [], stockReceipt: [], stockCount: [], wasteCase: [], workshopReceipt: [], workshopDelivery: [], stockReturn: [], salesReport: [] };
 for (const [actor, roleId] of [[admin,'ADMIN'],[otherAdmin,'ADMIN'],[inv,'INV']]) state.users.push({ id: actor.id, username: actor.username, firstName: 'First', lastName: 'Last', branchId: actor.branchId, roleId, trackingNumber: ++serial, passwordHash: 'hash:Current-secret-123', authVersion: 1, managementVersion: 1, mustChangePassword: false, isActive: true, createdAt: state.now, updatedAt: state.now });
 function full(row) { return row ? { ...copy(row), branch: copy(state.branches.find(b => b.id === row.branchId)), role: copy(state.roles.find(r => r.id === row.roleId)) } : null; }
 const tx = {
  $queryRaw: async strings => strings.join('?').includes('CURRENT_TIMESTAMP') ? [{ now: copy(state.now) }] : [],
  user: {
   findUnique: async ({ where, select }) => project(full(state.users.find(row => match(row, where))), select),
   findMany: async ({ where, select, skip = 0, take = 100 }) => state.users.map(full).filter(row => match(row, where)).slice(skip, skip + take).map(row => project(row, select)),
   count: async ({ where }) => state.users.map(full).filter(row => match(row, where)).length,
   create: async ({ data, select }) => { if (state.users.some(row => row.username.toLowerCase() === data.username.toLowerCase())) throw Object.assign(Error('duplicate'), { code:'P2002' }); const row = { id:'user'+ ++serial, trackingNumber: serial, isActive: true, authVersion:1, managementVersion:1, mustChangePassword:false, ...copy(data), createdAt: state.now, updatedAt: state.now }; state.users.push(row); return project(full(row),select); },
   update: async ({ where, data, select }) => { const row = state.users.find(user => match(user,where)); if (!row) throw Error('missing'); for (const [key,value] of Object.entries(data)) row[key] = value?.increment ? row[key] + value.increment : copy(value); return project(full(row),select); },
  },
  branch: { findUnique: async ({ where }) => copy(state.branches.find(row => match(row,where))), findMany: async ({ where }) => copy(state.branches.filter(row => match(row,where))) },
  role: { findUnique: async ({ where }) => copy(state.roles.find(row => match(row,where))), findMany: async ({ where }) => copy(state.roles.filter(row => match(row,where))) },
  stockDocumentLease: { count: async ({ where }) => state.stockLeases.filter(row => match(row,where)).length, deleteMany: async ({ where }) => { state.stockLeases=state.stockLeases.filter(row => !match(row,where)); } },
  requestEditLease: { count: async ({ where }) => state.requestLeases.filter(row => match(row,where)).length, deleteMany: async ({ where }) => { state.requestLeases=state.requestLeases.filter(row => !match(row,where)); } },
  userAdminEvent: { create: async ({ data }) => { if (state.failAudit) throw Error('audit failed'); state.events.push({ id:'event'+ ++serial,createdAt:state.now,...copy(data) }); }, findMany: async ({ where, select, take=100 }) => state.events.filter(row => match(row,where)).slice(-take).reverse().map(row => project({ ...copy(row),actor:full(state.users.find(u => u.id===row.actorId)) },select)) },
 };
 for (const name of ['dailyRequest','stockReceipt','stockCount','wasteCase','workshopReceipt','workshopDelivery','stockReturn','salesReport']) tx[name]={count:async({where})=>state[name].filter(row=>match(row,where)).length};
 const prisma = { ...tx, $transaction: async operation => { const previous=tail;let unlock;tail=new Promise(resolve=>unlock=resolve);await previous;const snapshot=copy(state);try{return await operation(tx);}catch(err){for(const key of Object.keys(state))delete state[key];Object.assign(state,snapshot);throw err;}finally{unlock();} } };
 const passwords = { hashPassword:async password=>'hash:'+password,verifyPassword:async(password,hash)=>hash==='hash:'+password };
 const mocks = { '@/lib/prisma': { prisma }, '../auth/password':passwords, '../workflow/wrokFlowDefinition':{ WorkflowDelegations:{ SUBMIT:{targetUsers:{BR02:[{userName:'manager2'}],BR01:[{userName:'workshop'}]}} } } };
 const service=await load('src/features/userManagement/userService.ts',mocks);
 const tokens=new Map();const jwt={verifyToken:token=>{if(!tokens.has(token))throw Error('bad token');return copy(tokens.get(token));},createToken:payload=>{const token='signed'+ ++serial;tokens.set(token,copy(payload));return token;}};
 const authentication=await load('src/features/auth/authMiddleware.ts',{'@/lib/prisma':{prisma},'./jwt':jwt});
 const changing=await load('src/features/auth/changePassword.ts',{'@/lib/prisma':{prisma},'./password':passwords});
 const login=await load('src/features/auth/authService.ts',{'@/lib/prisma':{prisma},'./password':passwords,'./jwt':jwt,'./authRepository':{authRepository:{findByUsername:(db,username)=>db.user.findUnique({where:{username},include:{role:true,branch:true}})}}});
 const input=(overrides={})=>({username:'new-user',firstName:'New',lastName:'Person',branchId:'BR01',roleId:'INV',temporaryPassword:'Temporary-secret-123',reason:'Create test account',...overrides});
 const action=(item,name,actor=admin,more={})=>service.userAction(actor,item.id,name,{version:item.managementVersion,reason:'Verified account management',...more});
 const update=(item,more={},actor=admin)=>service.updateUser(actor,item.id,{firstName:item.firstName,lastName:item.lastName,branchId:item.branchId,roleId:item.roleId,version:item.managementVersion,reason:'Verified profile changes',...more});
 const token=(actor=inv)=>{const value='token'+ ++serial;tokens.set(value,{userId:actor.id,username:actor.username,roleCode:actor.roleCode,branchId:actor.branchId,authVersion:actor.authVersion});return value;};
 return {state,tx,prisma,service,authentication,changing,login,input,action,update,token,tokens};
}
