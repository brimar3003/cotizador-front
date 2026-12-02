import type { Metadata } from 'next';
import './globals.css';

export const metadata:Metadata={
    title:'Libélula Seguros | Cotiza tu seguro',
    description:'Cotiza y emite tu póliza de manera sencilla.'
};

export default function RootLayout({children}:{children:React.ReactNode}) {
    return (
        <html lang="es">
            <body>
                {children}
            </body>
        </html>
    );
}
