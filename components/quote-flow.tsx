'use client';
import {useState, useTransition} from 'react';
import Link from 'next/link';
import {ArrowRight, Check, ChevronRight, CircleCheck, LockKeyhole, ShieldCheck, Sparkles} from 'lucide-react';
import {createQuote, getCoverages, issuePolicy, login, logout} from '@/app/actions';
import type {Item, Policy, Quote} from '@/lib/api';
import {Button} from '@/components/ui/button';

const names: Record<string, string> = {
    BASE: 'Prima base',
    AGE_FACTOR: 'Factor por edad',
    LOCATION_FACTOR: 'Factor por ubicación',
    COVERAGE_FACTOR: 'Cobertura seleccionada'
};

const money = (value: number) =>
    new Intl.NumberFormat('es-EC', {style: 'currency', currency: 'USD'}).format(value);

const field = 'mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100';

export function QuoteFlow({types, locations, catalogError, signedIn}: {
    types: Item[];
    locations: Item[];
    catalogError: string;
    signedIn: boolean
}) {

    const [type, setType] = useState('');
    const [coverage, setCoverage] = useState('');
    const [coverages, setCoverages] = useState<Item[]>([]);
    const [location, setLocation] = useState('');
    const [age, setAge] = useState('');
    const [quote, setQuote] = useState<Quote | null>(null);
    const [policy, setPolicy] = useState<Policy | null>(null);
    const [session, setSession] = useState(signedIn);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [confirm, setConfirm] = useState(false);
    const [pending, start] = useTransition();
    const [loadingCoverage, setLoadingCoverage] = useState(false);

    async function changeType(value: string) {
        setType(value);
        setCoverage('');
        setCoverages([]);
        setError('');
        if (!value) return;
        setLoadingCoverage(true);
        const result = await getCoverages(value);
        setLoadingCoverage(false);
        if (result.data) setCoverages(result.data.items); else setError(result.error);
    }

    function submitQuote(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        if (!types.some(x => x.code === type) || !coverages.some(x => x.code === coverage) || !locations.some(x => x.code === location) || !Number.isInteger(Number(age)) || Number(age) < 18 || Number(age) > 100) {
            setError('Revisa los campos: selecciona valores válidos y una edad entre 18 y 100 años.');
            return;
        }
        start(async () => {
            const result = await createQuote({insuranceType: type, coverage, location, age: Number(age)});
            if (result.data) {
                setQuote(result.data);
                setPolicy(null);
            } else setError(result.error);
        });
    }

    function submitLogin(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        start(async () => {
            const result = await login(email, password);
            if (result.error) setError(result.error); else {
                setSession(true);
                setPassword('');
            }
        });
    }

    function issue() {
        if (!quote) return;
        setError('');
        start(async () => {
            const result = await issuePolicy(quote.id);
            if (result.data) {
                setPolicy(result.data);
                setConfirm(false);
            } else setError(result.error);
        });
    }

    return (
        <div className="min-h-screen bg-[#f6f8f7] text-slate-900">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5"><Link href="/"
                                                                                                     className="flex items-center gap-2.5 text-xl font-bold tracking-tight"><span
                    className="grid h-10 w-10 place-items-center rounded-xl bg-teal-800 text-white"><ShieldCheck
                    size={22}/></span> libélula <span className="font-normal text-slate-400">seguros</span></Link><span
                    className="hidden items-center gap-2 text-sm text-slate-500 sm:flex"><LockKeyhole size={15}/> Tu información está protegida</span>
                </div>
            </header>
            <main className="mx-auto max-w-6xl px-5 py-10 md:py-14">
                <div className="mb-8 flex items-center justify-between gap-2"><span
                    className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.15em] text-teal-700"><Sparkles
                    size={15}/> Seguros a tu medida</span><Link href="/polizas"
                                                                className="text-sm font-semibold text-teal-800 underline">Mis
                    pólizas</Link></div>
                <div className="mb-10 max-w-2xl"><h1
                    className="text-4xl font-semibold tracking-tight text-slate-900 md:text-5xl">Protege lo que más
                    importa.</h1><p className="mt-4 text-lg leading-relaxed text-slate-500">Cotiza tu seguro en pocos
                    pasos y encuentra la cobertura ideal para ti.</p></div>
                <div className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-400"><span
                    className="flex items-center gap-2 text-teal-800"><b
                    className="grid h-7 w-7 place-items-center rounded-full bg-teal-800 text-xs text-white">1</b> Cotiza</span><ChevronRight
                    size={16}/><span className={quote ? 'text-teal-800' : ''}>2. Revisa tu oferta</span><ChevronRight
                    size={16}/><span className={policy ? 'text-teal-800' : ''}>3. Emite tu póliza</span></div>
                {catalogError &&
                    <div role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{catalogError}
                        <Link className="font-semibold underline" href="/">Reintentar</Link></div>}{error &&
                <div role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</div>}
                <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                        <div className="mb-7"><h2 className="text-xl font-semibold">Cuéntanos sobre ti</h2><p
                            className="mt-1 text-sm text-slate-500">Completa los datos para calcular tu cotización.</p>
                        </div>
                        <form onSubmit={submitQuote} className="space-y-5"><label className="block text-sm font-medium">Tipo
                            de seguro<select className={field} required value={type}
                                             onChange={e => void changeType(e.target.value)}>
                                <option value="">Selecciona un seguro</option>
                                {types.map(x => <option key={x.code} value={x.code}>{x.name}</option>)}</select></label><label
                            className="block text-sm font-medium">Cobertura<select className={field} required
                                                                                   disabled={!type || loadingCoverage}
                                                                                   value={coverage}
                                                                                   onChange={e => setCoverage(e.target.value)}>
                            <option
                                value="">{loadingCoverage ? 'Cargando coberturas...' : 'Selecciona una cobertura'}</option>
                            {coverages.map(x => <option key={x.code} value={x.code}>{x.name}</option>)}
                        </select></label>{type && !loadingCoverage && coverages.length === 0 &&
                            <button type="button" onClick={() => void changeType(type)}
                                    className="text-sm font-semibold text-teal-700 underline">Reintentar
                                coberturas</button>}
                            <div className="grid gap-5 sm:grid-cols-1">
                             <label
                                className="block text-sm font-medium">Ubicación<select className={field} required
                                                                                       value={location}
                                                                                       onChange={e => setLocation(e.target.value)}>
                                <option value="">Selecciona provincia</option>
                                {locations.map(x => <option key={x.code} value={x.code}>{x.name}</option>)}
                            </select></label>
                             <label className="block text-sm font-medium">Edad<input
                                 className={field} type="number" min="18" max="100" required placeholder="Ej. 35"
                                 value={age} onChange={e => setAge(e.target.value)}/>
                             </label>
                            </div>
                            <Button className="mt-3 w-full"
                                    disabled={pending || !!catalogError}>{pending ? 'Procesando...' : 'Calcular mi cotización'}
                                <ArrowRight size={17}/></Button></form>
                    </section>
                    <aside className="space-y-5">
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                            <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Tu
                                cotización</h2><span
                                className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">ESTIMADA</span>
                            </div>
                            {!quote ? <div className="py-12 text-center">
                                    <div
                                        className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-teal-50 text-teal-700">
                                        <ShieldCheck size={30}/></div>
                                    <p className="mt-5 font-medium">Tu tranquilidad comienza aquí</p><p
                                    className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-500">Completa el
                                    formulario para conocer el detalle de tu cotización.</p></div> :
                                <div><p className="mt-7 text-sm text-slate-500">Prima estimada</p><p
                                    className="mt-1 text-4xl font-semibold tracking-tight">{money(quote.estimatedPremium)}</p>
                                    <div className="my-6 border-t border-slate-100"/>
                                    <h3 className="mb-4 text-sm font-semibold">Desglose de tu prima</h3>
                                    <div className="space-y-3">{quote.breakdown.map(item => <div key={item.concept}
                                                                                                 className="flex justify-between text-sm">
                                        <span
                                            className="text-slate-500">{names[item.concept] ?? item.concept}</span><span
                                        className="font-medium">{money(item.amount)}</span></div>)}</div>
                                    <div
                                        className="mt-6 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500">Esta
                                        cotización es una estimación calculada con los datos proporcionados.
                                    </div>
                                </div>}</section>
                        {quote && !policy &&
                            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2
                                className="text-lg font-semibold">Emite tu póliza</h2>{!session ? <><p
                                className="mt-1 text-sm text-slate-500">Inicia sesión para continuar de forma
                                segura.</p>
                                <form className="mt-4 space-y-3" onSubmit={submitLogin}><label
                                    className="block text-sm font-medium">Correo electrónico<input type="email"
                                                                                                   autoComplete="username"
                                                                                                   required
                                                                                                   className={field}
                                                                                                   value={email}
                                                                                                   onChange={e => setEmail(e.target.value)}/></label><label
                                    className="block text-sm font-medium">Contraseña<input type="password"
                                                                                           autoComplete="current-password"
                                                                                           required className={field}
                                                                                           value={password}
                                                                                           onChange={e => setPassword(e.target.value)}/></label><Button
                                    disabled={pending}
                                    className="w-full">{pending ? 'Ingresando...' : 'Iniciar sesión'}</Button></form>
                            </> : <><p className="mt-2 text-sm text-slate-500">Revisa tu cotización y confirma para
                                emitir tu póliza.</p><label className="mt-4 flex items-start gap-2 text-sm"><input
                                type="checkbox" checked={confirm} onChange={e => setConfirm(e.target.checked)}
                                className="mt-1 accent-teal-800"/> Confirmo que deseo emitir esta póliza.</label><Button
                                type="button" disabled={!confirm || pending} onClick={issue}
                                className="mt-4 w-full">{pending ? 'Emitiendo...' : 'Emitir póliza'} <ArrowRight
                                size={17}/></Button>
                                <button onClick={() => start(async () => {
                                    await logout();
                                    setSession(false);
                                })} className="mt-4 text-xs text-slate-500 underline">Cerrar sesión
                                </button>
                            </>}</section>}
                        {policy && <section className="rounded-2xl border border-teal-200 bg-teal-50 p-6"><CircleCheck
                            className="text-teal-700" size={28}/><h2
                            className="mt-3 text-lg font-semibold text-teal-950">¡Tu póliza está activa!</h2><p
                            className="mt-2 break-all text-sm text-teal-800">Número: {policy.id}</p><p
                            className="mt-1 flex items-center gap-1 text-sm text-teal-800"><Check
                            size={15}/> Estado: {policy.status}</p><Link href="/polizas"
                                                                         className="mt-4 inline-block text-sm font-semibold text-teal-800 underline">Ver
                            mis pólizas</Link></section>}</aside>
                </div>
                <p className="mt-8 text-center text-xs text-slate-400">Tu información se utiliza únicamente para
                    gestionar tu cotización.</p></main>
        </div>
    );
}
