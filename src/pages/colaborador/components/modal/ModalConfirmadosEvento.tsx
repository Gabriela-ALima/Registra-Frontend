import { useMemo, useState } from 'react';
import { formatarDataPtBr } from '../../../../utils/formatadores';

export interface AssociadoConfirmadoItem {
  id: string | number;
  nomeCompleto: string;
  email?: string;
  cpf?: string;
  confirmadoEm?: string;
}

interface Props {
  evento: {
    titulo: string;
    data: string;
    horario: string;
    local: string;
    capacidadeMaxima?: number | null;
  };
  confirmados: AssociadoConfirmadoItem[];
  carregando: boolean;
  erro: string | null;
  onFechar: () => void;
}

export function ModalConfirmadosEvento({
  evento,
  confirmados,
  carregando,
  erro,
  onFechar,
}: Props) {
  const [busca, setBusca] = useState('');

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    if (!t) return confirmados;
    return confirmados.filter(
      (a) =>
        a.nomeCompleto.toLowerCase().includes(t) ||
        (a.email ?? '').toLowerCase().includes(t) ||
        (a.cpf ?? '').toLowerCase().includes(t),
    );
  }, [confirmados, busca]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-confirmados"
    >
      <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6 max-h-[85vh] flex flex-col">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
              Confirmados • {formatarDataPtBr(evento.data)} às {evento.horario}
            </span>
            <h2
              id="titulo-modal-confirmados"
              className="text-base font-bold text-teal-dark mt-1"
            >
              {evento.titulo}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{evento.local}</p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar lista de confirmados"
            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Filtrar por nome, e-mail ou CPF..."
          className="mt-4 w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
        />

        <div className="mt-4 overflow-y-auto flex-1 divide-y divide-slate-100 border border-slate-100 rounded-md px-3">
          {carregando && (
            <p className="py-8 text-center text-xs text-slate-400">
              Carregando associados confirmados...
            </p>
          )}
          {!carregando && erro && (
            <p className="py-8 text-center text-xs text-rose-600">{erro}</p>
          )}
          {!carregando && !erro && filtrados.length === 0 && (
            <p className="py-8 text-center text-xs text-slate-400">
              Nenhum associado confirmou presença neste evento.
            </p>
          )}
          {!carregando &&
            !erro &&
            filtrados.map((assoc) => (
              <div
                key={assoc.id}
                className="py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-teal-dark truncate">
                    {assoc.nomeCompleto}
                  </p>
                  {(assoc.email || assoc.cpf) && (
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {[assoc.email, assoc.cpf].filter(Boolean).join(' • ')}
                    </p>
                  )}
                </div>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5 shrink-0">
                  Confirmado
                </span>
              </div>
            ))}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            Total confirmados:{' '}
            <strong className="text-teal-dark">{confirmados.length}</strong>
            {evento.capacidadeMaxima ? ` / ${evento.capacidadeMaxima}` : ''}
          </span>
          <button
            type="button"
            onClick={onFechar}
            className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}