import 'server-only';

const quoteUrl = process.env.QUOTE_SERVICE_URL ?? 'http://localhost:3001';
const policyUrl = process.env.POLICY_SERVICE_URL ?? 'http://localhost:3002';
export type Item = { code: string; name: string };
export type Quote = { id: string; estimatedPremium: number; breakdown: { concept: string; amount: number }[] };
export type Policy = { id: string; quoteId: string; status: string; issuedAt: string };

export async function api<T>(service: 'quote' | 'policy', path: string, options: RequestInit = {}): Promise<T> {
    let response: Response;
    try {
        response = await fetch(`${service === 'quote' ? quoteUrl : policyUrl}${path}`, {
            ...options,
            cache: 'no-store',
            signal: AbortSignal.timeout(8000),
            headers: {'Content-Type': 'application/json', ...options.headers}
        });
    } catch {
        throw new Error('No fue posible conectar con el servicio. Intenta de nuevo.');
    }
    if (!response.ok) {
        const problem = await response.json().catch(() => null);
        const detail = problem?.detail;
        throw new Error(Array.isArray(detail) ? detail.join('. ') : typeof detail === 'string' ? detail : 'Ocurrió un error. Intenta de nuevo.');
    }
    return response.json() as Promise<T>;
}
