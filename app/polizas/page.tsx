import { cookies } from 'next/headers';
import Link from 'next/link';
import { api, type Policy } from '@/lib/api';
import { PolicyList } from '@/components/policies/policy-list';
import { PolicyLogin } from '@/components/policies/policy-login';

export const dynamic = 'force-dynamic';

export default async function PoliciesPage() {

  const token = (await cookies()).get('session')?.value;

  let policies: Policy[] | null = null;

  let error = '';

  if (token) {
    try {
      policies = await api<Policy[]>('policy', '/policies', { headers: { Authorization: `Bearer ${token}` } });
    } catch {
      error = 'No pudimos cargar tus pólizas. Comprueba tu sesión y vuelve a intentarlo.';
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f8f7] px-5 py-10 text-slate-900 print:bg-white">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-teal-800 underline print:hidden">← Volver a cotizar</Link>
        <h1 className="mt-6 text-3xl font-semibold">Mis pólizas</h1>
        <p className="mt-2 text-slate-500 print:hidden">Consulta las pólizas emitidas con tu cuenta.</p>
        {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
        {policies ? <PolicyList policies={policies}/> : <PolicyLogin/>}
      </div>
    </main>
  );

}
