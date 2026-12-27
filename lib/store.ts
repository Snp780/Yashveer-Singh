import {db} from './db';
export async function settings(){const rows=await db.setting.findMany();return Object.fromEntries(rows.map(r=>[r.key,r.value])) as Record<string,unknown>}
export const money=(p:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(p/100);
