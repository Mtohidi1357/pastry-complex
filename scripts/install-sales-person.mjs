import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),file=path.join(root,'prisma/schema.prisma'),original=fs.readFileSync(file,'utf8');
let source=original;
if(!/^model UserAdminEvent\s*\{/m.test(source)||!/^model SalesReport\s*\{/m.test(source))throw Error('Install the tested user-management and sales packages first. No files changed.');
const additions={User:['salesAssigned SalesReport[] @relation("SalesAssignee")'],SalesReport:['assignedToId String?','assignedTo User? @relation("SalesAssignee", fields: [assignedToId], references: [id], onDelete: Restrict)','@@index([assignedToId, status])']};
const normalize=value=>value.trim().replace(/\s+/g,' ');
for(const[name,fields]of Object.entries(additions)){
 const pattern=new RegExp('(^model '+name+'\\s*\\{)([\\s\\S]*?)(^\\})','m');
 source=source.replace(pattern,(_,open,body,close)=>{
  const lines=body.split(/\r?\n/),missing=[];
  for(const field of fields){const present=lines.find(line=>field.startsWith('@@')?normalize(line)===field:new RegExp('^\\s*'+field.split(' ')[0]+'\\s').test(line));if(present&&normalize(present)!==field)throw Error('Conflicting '+name+'.'+field.split(' ')[0]+'. No files changed.');if(!present)missing.push('  '+field);}
  return open+body+(missing.length?'\n'+missing.join('\n')+'\n':'')+close;
 });
}
if((source.match(/@relation\("SalesAssignee"/g)??[]).length!==2)throw Error('Incomplete SalesAssignee relation. No files changed.');
if(source===original){console.log('Sales-person schema already installed.');process.exit(0);}
if(process.argv.includes('--check')){console.log('Sales-person schema can be installed. No files changed.');process.exit(0);}
if(!fs.existsSync(file+'.before-sales-person.bak'))fs.writeFileSync(file+'.before-sales-person.bak',original,{flag:'wx'});
fs.writeFileSync(file,source);console.log('Sales assignment relation added. No database changes performed.');
