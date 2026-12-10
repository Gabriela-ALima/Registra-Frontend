import {
  formatarDataPtBr,
  mascararCpf,
  obterIniciais,
} from '../../../../utils/formatadores';

export type SituacaoCadastro = 'PENDENTE' | 'EM_ANALISE' | 'ATIVO' | 'INATIVO';

export interface AssociadoAnalise {
  id: number;
  nomeCompleto: string;
  cpf: string;
  email: string;
  telefone: string | null;
  situacao: SituacaoCadastro;
  motivoPendencia: string | null;
  cadastroConcluido: boolean;
  createdAt: string;
}

interface ItemFilaAprovacaoProps {
  item: AssociadoAnalise;
  processando: boolean;
  onPendenciar: (item: AssociadoAnalise) => void;
  onAprovar: (item: AssociadoAnalise) => void;
}

export function ItemFilaAprovacao({
  item,
  processando,
  onPendenciar,
  onAprovar,
}: ItemFilaAprovacaoProps) {
  const estaEmReanalise = item.situacao === 'EM_ANALISE';

  return (
    <div className="py-5 first:pt-2 last:pb-2 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex items-start gap-3.5 min-w-0">
        <div
          aria-hidden="true"
          className="w-9 h-9 rounded-md bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5"
        >
          {obterIniciais(item.nomeCompleto)}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-teal-dark">
              {item.nomeCompleto}
            </p>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                estaEmReanalise
                  ? 'bg-sky-50 text-sky-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {estaEmReanalise
                ? 'Reenviado para análise'
                : 'Aguardando ajuste / análise'}
            </span>
          </div>

          <p className="text-xs text-slate-500 mt-0.5">
            {item.email}
            {item.telefone ? ` • ${item.telefone}` : ''}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {mascararCpf(item.cpf)} • Cadastro em {formatarDataPtBr(item.createdAt)}
          </p>

          {item.motivoPendencia && (
            <div className="mt-2 rounded-md border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
              <span className="font-semibold">Motivo registrado: </span>
              <span>{item.motivoPendencia}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0 self-end lg:self-center">
        <button
          type="button"
          disabled={processando}
          onClick={() => onPendenciar(item)}
          className="px-3.5 py-2 rounded-md border border-amber-200 bg-amber-50/60 hover:bg-amber-100/70 disabled:opacity-50 text-xs font-semibold text-amber-800 transition-colors cursor-pointer"
        >
          Colocar em pendência
        </button>

        <button
          type="button"
          disabled={processando}
          onClick={() => onAprovar(item)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <span aria-hidden="true">✓</span>
          <span>Aprovar cadastro</span>
        </button>
      </div>
    </div>
  );
}