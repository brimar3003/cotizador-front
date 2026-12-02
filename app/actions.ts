'use server';
import { cookies } from 'next/headers';
import { api, type Item, type Policy, type Quote } from '@/lib/api';

type Result<T> = {data:T;error?:never}|{data?:never;error:string};

async function attempt<T>(fn:()=>Promise<T>):Promise<Result<T>> {
    try{
        return {data:await fn()}
    } catch (e) {
        return {error:e instanceof Error?e.message:'Ocurrió un error inesperado'}
    }
}

export async function getCoverages(type:string) {
    return attempt(()=>api<{items:Item[]}>('quote',`/catalogs/coverages?insuranceType=${encodeURIComponent(type)}`));
}

export async function createQuote(input:{insuranceType:string;coverage:string;age:number;location:string}) {
    return attempt(()=>api<Quote>('quote','/quotes',{method:'POST',body:JSON.stringify(input)}));
}

export async function login(email:string,password:string) {
    return attempt(async()=>{const result=await api<{accessToken:string}>('policy','/auth/login',{method:'POST',body:JSON.stringify({email,password})}); (await cookies()).set('session',result.accessToken,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:900}); return true;});
}

export async function logout() {(
    await cookies()).delete('session');
}

export async function issuePolicy(quoteId:string) {
    return attempt(async()=>{const token=(await cookies()).get('session')?.value;if(!token) throw new Error('Inicia sesión para emitir tu póliza.');return api<Policy>('policy','/policies',{method:'POST',headers:{Authorization:`Bearer ${token}`},body:JSON.stringify({quoteId})});});
}
