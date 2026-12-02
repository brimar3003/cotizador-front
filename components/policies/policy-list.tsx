'use client';
import Link from 'next/link';
import type { Policy } from '@/lib/api';
import { Button } from '@/components/ui/button';

export function PolicyList({ policies }: { policies: Policy[] }) {

  if (!policies.length)
    return (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6"><p>Aún no tienes pólizas emitidas.</p><Link href="/" className="mt-3 inline-block text-sm font-semibold text-teal-800 underline">Cotizar un seguro</Link></div>
    );

  return (
      <section className="mt-6 space-y-4">
        <Button type="button" className="print:hidden" onClick={() => window.print()}>Imprimir o guardar como PDF</Button>
        {policies.map(policy => <article key={policy.id} className="break-inside-avoid rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold">Póliza</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div><dt className="font-medium">Número de póliza</dt><dd className="break-all text-slate-600">{policy.id}</dd></div>
            <div><dt className="font-medium">Estado</dt><dd className="text-slate-600">{policy.status === 'ACTIVE' ? 'Activa' : policy.status}</dd></div>
            <div><dt className="font-medium">Fecha de emisión</dt><dd className="text-slate-600">{new Date(policy.issuedAt).toLocaleDateString('es-EC', { timeZone: 'America/Guayaquil', year: 'numeric', month: 'long', day: 'numeric' })}</dd></div>
            <div><dt className="font-medium">Número de cotización</dt><dd className="break-all text-slate-600">{policy.quoteId}</dd></div>
          </dl>
        </article>)}
      </section>
  );
}
