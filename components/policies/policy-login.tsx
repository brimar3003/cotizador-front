'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '@/app/actions';
import { Button } from '@/components/ui/button';

export function PolicyLogin() {

  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, start] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    start(async () => {
      const result = await login(email, password);
      if (result.error) setError(result.error);
      else { setPassword(''); router.refresh(); }
    });
  }

  const field = 'mt-2 w-full rounded-xl border border-slate-300 px-4 py-3';

  return (
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 print:hidden">
        <h2 className="text-lg font-semibold">Inicia sesión para ver tus pólizas</h2>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <label className="block text-sm font-medium">Correo electrónico<input className={field} type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)}/></label>
        <label className="block text-sm font-medium">Contraseña<input className={field} type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)}/></label>
        <Button disabled={pending}>{pending ? 'Ingresando...' : 'Iniciar sesión'}</Button>
      </form>
  );

}
