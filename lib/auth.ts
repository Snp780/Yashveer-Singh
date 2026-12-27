import {cookies} from 'next/headers';
import {SignJWT,jwtVerify} from 'jose';
import {db} from './db';
const key=()=>{const s=process.env.SESSION_SECRET;if(!s||s.length<32)throw Error('Configure SESSION_SECRET');return new TextEncoder().encode(s)};
export async function session(id:string){const token=await new SignJWT({}).setProtectedHeader({alg:'HS256'}).setSubject(id).setIssuedAt().setExpirationTime('7d').sign(key());(await cookies()).set('sleek_session',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:604800});}
export async function user(){try{const t=(await cookies()).get('sleek_session')?.value;if(!t)return null;const {payload}=await jwtVerify(t,key());return await db.user.findUnique({where:{id:payload.sub}})}catch{return null}}
export async function admin(){const u=await user();if(u?.role!=='ADMIN')throw Error('Admin access required');return u;}
export async function logout(){(await cookies()).delete('sleek_session');}
