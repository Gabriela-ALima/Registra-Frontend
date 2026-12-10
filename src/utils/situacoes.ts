export type EstiloSituacao = {
  rotulo: string;
  texto: string;
  ponto: string;
  badge: string;
};

const MAPA_SITUACOES: Record<string, EstiloSituacao> = {
  ATIVO: {
    rotulo: 'Ativo',
    texto: 'text-emerald-700',
    ponto: 'bg-emerald-600',
    badge: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  PAGO: {
    rotulo: 'Pago',
    texto: 'text-emerald-700',
    ponto: 'bg-emerald-600',
    badge: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  PENDENTE: {
    rotulo: 'Pendente',
    texto: 'text-amber-700',
    ponto: 'bg-amber-600',
    badge: 'text-amber-700 bg-amber-50 border-amber-200',
  },
  ATRASADO: {
    rotulo: 'Atrasado',
    texto: 'text-rose-600',
    ponto: 'bg-rose-600',
    badge: 'text-rose-600 bg-rose-50 border-rose-200',
  },
  CANCELADO: {
    rotulo: 'Cancelado',
    texto: 'text-rose-600',
    ponto: 'bg-rose-600',
    badge: 'text-rose-600 bg-rose-50 border-rose-200',
  },
  ENCERRADO: {
    rotulo: 'Encerrado',
    texto: 'text-slate-500',
    ponto: 'bg-slate-400',
    badge: 'text-slate-600 bg-slate-100 border-slate-200',
  },
};

export function obterEstiloSituacao(situacao?: string): EstiloSituacao {
  if (!situacao) {
    return {
      rotulo: '—',
      texto: 'text-slate-500',
      ponto: 'bg-slate-400',
      badge: 'text-slate-600 bg-slate-100 border-slate-200',
    };
  }

  const chave = situacao.trim().toUpperCase();
  return (
    MAPA_SITUACOES[chave] ?? {
      rotulo: chave.charAt(0) + chave.slice(1).toLowerCase(),
      texto: 'text-teal-dark',
      ponto: 'bg-teal-primary',
      badge: 'text-teal-dark bg-slate-100 border-slate-200',
    }
  );
}