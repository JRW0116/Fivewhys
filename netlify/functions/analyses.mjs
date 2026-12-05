import {getUser, verifyRequestOrigin} from '@netlify/identity';
import {getDatabase} from '@netlify/database';
export function validateAnalysis(data) {
 if(!data||typeof data!=='object'||Array.isArray(data)||!Array.isArray(data.actions)||data.actions.length>1000) return false;
 const allowed=['analysisTitle','facilitator','department','analysisDate','problemStatement','why1','why2','why3','why4','why5','therefore1','therefore2','therefore3','therefore4','therefore5','rootCause'];
 if(Object.keys(data).some(key=>key!=='actions'&&!allowed.includes(key))) return false;
 if(allowed.some(key=>data[key]!==undefined&&(typeof data[key]!=='string'||data[key].length>20000)))return false;
 return data.actions.every(a=>a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).every(k=>['action','owner','dueDate'].includes(k))&&Object.values(a).every(v=>typeof v==='string'&&v.length<=20000));
}
export const createHandler = ({getUser, getDatabase, verifyRequestOrigin}) => async request=>{
 const user=await getUser(); if(!user)return new Response('Please sign in',{status:401});
 const db=getDatabase();
 if(request.method==='GET') {const rows=user.roles?.includes('admin')?await db.sql`SELECT id,owner_email,data,created_at FROM analyses ORDER BY id DESC`:await db.sql`SELECT id,owner_email,data,created_at FROM analyses WHERE owner_id=${user.id} ORDER BY id DESC`;return Response.json({records:rows,admin:!!user.roles?.includes('admin')},{headers:{'Cache-Control':'no-store'}});}
 if(request.method!=='POST')return new Response('Method not allowed',{status:405});
 try{verifyRequestOrigin(request);}catch{return new Response('Forbidden',{status:403});}
 const raw=await request.text();if(raw.length>1000000)return new Response('Too large',{status:413});
 let data;try{data=JSON.parse(raw);}catch{return new Response('Invalid JSON',{status:400});}
 if(!validateAnalysis(data)||!user.email)return new Response('Invalid analysis',{status:400});
 await db.sql`INSERT INTO analyses(owner_id,owner_email,data) VALUES(${user.id},${user.email},${JSON.stringify(data)}::jsonb)`;
 return Response.json({saved:true},{headers:{'Cache-Control':'no-store'}});
};

export default createHandler({getUser, getDatabase, verifyRequestOrigin});
