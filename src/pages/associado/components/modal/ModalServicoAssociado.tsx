import type { Servico } from '../../../../tipos/servico';

interface ModalServicoAssociadoProps {
  servico: Servico;
  onFechar: () => void;
  onReservar: (servico: Servico) => void;
}

export function ModalServicoAssociado({
  servico,
  onFechar,
  onReservar,
}: ModalServicoAssociadoProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-servico"
    >
      <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
              Registra+ / Detalhes do serviço
            </span>
            <h3
              id="titulo-modal-servico"
              className="text-xl font-bold text-teal-dark mt-1"
            >
              {servico.nome}
            </h3>
          </div>

          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar modal"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-4 text-xs">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block">
              Descrição
            </span>
            <p className="text-slate-600 mt-1.5">
              {servico.descricao?.trim() ||
                'Sem descrição adicional informada.'}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block">
              Local
            </span>
            <p className="text-slate-700 font-medium mt-1.5">
              {servico.local?.trim() || 'Não informado'}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block">
              Capacidade
            </span>
            <p className="text-slate-600 mt-1.5">
              {servico.capacidade !== null
                ? `${servico.capacidade} pessoas`
                : 'Não informada'}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={() => onReservar(servico)}
            className="px-5 py-2.5 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Reservar este serviço
          </button>
        </div>
      </div>
    </div>
  );
}