import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { QuoteFlow } from './quote-flow';

vi.mock('@/app/actions',()=>({getCoverages:vi.fn(async()=>({data:{items:[{code:'BASICA',name:'Básica'}]}})),createQuote:vi.fn(async()=>({data:{id:'quote-1',estimatedPremium:220,breakdown:[{concept:'BASE',amount:220}]}})),issuePolicy:vi.fn(async()=>({data:{id:'policy-1',status:'ACTIVE',issuedAt:'2026-01-01'}})),login:vi.fn(),logout:vi.fn()}));
describe('cotización y emisión',()=>{it('permite cotizar, confirmar y emitir',async()=>{
 render(<QuoteFlow types={[{code:'AUTO',name:'Seguro de auto'}]} locations={[{code:'EC-AZUAY',name:'Azuay'}]} catalogError="" signedIn={true}/>);
 fireEvent.change(screen.getByLabelText('Tipo de seguro'),{target:{value:'AUTO'}});
 await screen.findByRole('option',{name:'Básica'});
 fireEvent.change(screen.getByLabelText('Cobertura'),{target:{value:'BASICA'}});
 fireEvent.change(screen.getByLabelText('Edad'),{target:{value:'35'}});
 fireEvent.change(screen.getByLabelText('Ubicación'),{target:{value:'EC-AZUAY'}});
 fireEvent.click(screen.getByRole('button',{name:/Calcular mi cotización/i}));
 await screen.findByText('Prima estimada');
 fireEvent.click(screen.getByRole('checkbox'));
 fireEvent.click(screen.getByRole('button',{name:/Emitir póliza/i}));
 await waitFor(()=>expect(screen.getByText(/policy-1/)).toBeTruthy());
});});
