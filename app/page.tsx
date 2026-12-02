import { cookies } from 'next/headers';
import { api, type Item } from '@/lib/api';
import { QuoteFlow } from '@/components/quote-flow';

export const dynamic='force-dynamic';

export default async function Home() {

 let types:Item[]=[];let locations:Item[]=[];let error='';

 try {
  const [a,b]=await Promise.all([api<{items:Item[]}>('quote','/catalogs/insurance-types'),api<{items:Item[]}>('quote','/catalogs/locations')]);types=a.items;locations=b.items;
 } catch {
  error='No pudimos cargar los catálogos. Comprueba que el servicio de cotizaciones esté disponible.';
 }

 const signedIn=Boolean((await cookies()).get('session')?.value);

 return (
     <QuoteFlow types={types} locations={locations} catalogError={error} signedIn={signedIn}/>
 );

}
