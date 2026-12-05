import React from 'react';

interface CabecalhoAssociadoProps {
  breadcrumb: string;
  titulo: string;
  subtitulo: string;
  acao?: React.ReactNode;
}

export function NavbarAssociado({
  breadcrumb,
  titulo,
  subtitulo,
  acao,
}: CabecalhoAssociadoProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-slate-400 block">
          {breadcrumb}
        </span>
        <h1 className="text-3xl font-bold text-teal-dark tracking-tight mt-1">
          {titulo}
        </h1>
        <p className="text-xs text-slate-500 mt-1">{subtitulo}</p>
      </div>

      {acao && <div className="flex items-center gap-3 self-start sm:self-auto">{acao}</div>}
    </div>
  );
}