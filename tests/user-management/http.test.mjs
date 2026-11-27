import test from 'node:test';
import assert from 'node:assert/strict';
import { load,AuthenticationError } from './loader.mjs';
import { admin } from './harness.mjs';
const parse={parse:value=>value};
const z={uuid:()=>parse,enum:()=>parse};
test('HTTP authenticates before operations; default rejects restricted-password mode',async()=>{
 let options,called=false;
 const http=await load('src/features/userManagement/userHttp.ts',{'../auth/authMiddleware':{authenticate:async(req,value)=>{options=value;throw new AuthenticationError('expired');}},'@/lib/centralResponse':{success:()=>{},failure:(code,message,status)=>Response.json({code,message},{status})},zod:{ZodError:class extends Error{}}});
 const response=await http.userHttp({},async()=>called=true);assert.equal(response.status,401);assert.equal(called,false);assert.equal(options.allowPasswordChange,false);
});
test('only password-change endpoint requests restricted-password authentication',async()=>{
 let flag,actor,body;
 const route=await load('src/app/api/auth/change-password/route.ts',{'@/features/userManagement/userHttp':{userHttp:async(req,operation,status,allow)=>{flag=allow;return operation(admin);}},'@/features/auth/changePassword':{changePassword:async(user,current,next)=>{actor=user;body={current,next};}},'@/features/userManagement/userValidation':{changePasswordBody:parse}});
 await route.POST({json:async()=>({currentPassword:'old',newPassword:'new'})});assert.equal(flag,true);assert.equal(actor.id,admin.id);assert.equal(body.current,'old');
});
test('admin action forwards expected version and target ID',async()=>{
 let call;
 const route=await load('src/app/api/admin/users/[id]/[action]/route.ts',{zod:{z},'@/features/userManagement/userHttp':{userHttp:async(req,op)=>op(admin)},'@/features/userManagement/userService':{userAction:async(...args)=>call=args},'@/features/userManagement/userValidation':{userActionBody:parse,resetPasswordBody:parse}});
 await route.POST({json:async()=>({version:3,reason:'Reset after verification',temporaryPassword:'Private-secret-123'})},{params:Promise.resolve({id:'user-id',action:'reset-password'})});assert.equal(call[0].id,admin.id);assert.equal(call[1],'user-id');assert.equal(call[2],'reset-password');assert.equal(call[3].version,3);
});
test('profile route forwards expected version without changing target ID',async()=>{
 let call;
 const route=await load('src/app/api/admin/users/[id]/route.ts',{zod:{z},'@/features/userManagement/userHttp':{userHttp:async(req,op)=>op(admin)},'@/features/userManagement/userService':{updateUser:async(...args)=>call=args,userDetail:async()=>{}},'@/features/userManagement/userValidation':{updateUserBody:parse}});
 await route.PATCH({json:async()=>({version:2,firstName:'Changed'})},{params:Promise.resolve({id:'stable-id'})});assert.equal(call[1],'stable-id');assert.equal(call[2].version,2);
});
