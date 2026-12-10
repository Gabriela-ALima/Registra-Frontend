import type { TermoVigente } from '../../../../tipos/termo';
import { formatarDataPtBr } from '../../../../utils/formatadores';

interface ModalTermoAssociadoProps {
  termo: TermoVigente;
  termoJaAceito: boolean;
  statusTexto: string;
  aceitando: boolean;
  erroAceite: string | null;
  onFechar: () => void;
  onAceitar: () => void;
}

export function ModalTermoAssociado({
  termo,
  termoJaAceito,
  statusTexto,
  aceitando,
  erroAceite,
  onFechar,
  onAceitar,
}: ModalTermoAssociadoProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-termo"
    >
      <div className="bg-white rounded-lg border border-slate-200 max-w-2xl w-full p-6 max-h-[85vh] flex flex-col">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
              Versão {termo.versao} • {statusTexto}
            </span>
            <h3
              id="titulo-modal-termo"
              className="text-base font-bold text-teal-dark mt-1"
            >
              Termo de aceite e condições de associação
            </h3>
          </div>

          <button
            type="button"
            onClick={onFechar}
            className="text-xs text-slate-400 hover:text-teal-dark cursor-pointer"
          >
            Fechar ✕
          </button>
        </div>

        {erroAceite && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {erroAceite}
          </div>
        )}

        <div className="mt-4 overflow-y-auto pr-1 text-xs text-slate-600 leading-relaxed whitespace-pre-line border-y border-slate-100 py-4">
          {termo.conteudo}
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 text-[11px] text-slate-400">
          <span>Criado em {formatarDataPtBr(termo.criadoEm)}</span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onFechar}
              className="px-3.5 py-2 rounded-md border border-slate-200 text-teal-dark hover:bg-slate-50 text-xs font-medium transition-colors cursor-pointer"
            >
              Fechar
            </button>

            {!termoJaAceito && (
              <button
                type="button"
                disabled={aceitando}
                onClick={onAceitar}
                className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {aceitando ? 'Registrando aceite...' : 'Aceitar termo'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}