import {
  classeSituacaoEvento,
  extrairDiaEMesCurto,
  formatarHorarioCurto,
  verificarPresencaConfirmada,
  type EventoAssociadoItem,
} from '../../../../utils/eventos';

interface ModalEventoAssociadoProps {
  evento: EventoAssociadoItem;
  processando: boolean;
  onAlterarPresenca: (
    evento: EventoAssociadoItem,
    acao: 'confirmar' | 'cancelar',
  ) => void;
  onFechar: () => void;
}

export function ModalEventoAssociado({
  evento,
  processando,
  onAlterarPresenca,
  onFechar,
}: ModalEventoAssociadoProps) {
  const { dia, mesAno } = extrairDiaEMesCurto(evento.data);
  const horario = formatarHorarioCurto(evento.horario);
  const confirmado = verificarPresencaConfirmada(evento);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-evento"
    >
      <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span
              className={`text-[10px] font-semibold tracking-[0.16em] uppercase block ${classeSituacaoEvento(
                evento.situacao,
              )}`}
            >
              {evento.situacao} • {dia}/{mesAno} às {horario}
            </span>
            <h3
              id="titulo-modal-evento"
              className="text-base font-bold text-teal-dark mt-1"
            >
              {evento.titulo}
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

        <p className="text-xs text-slate-500 leading-relaxed mt-4">
          {evento.descricao?.trim() ||
            'Sem descrição adicional informada para este evento.'}
        </p>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>{evento.local}</span>
          <span className="font-semibold text-teal-primary">
            {evento.capacidadeMaxima !== null
              ? `Até ${evento.capacidadeMaxima} participantes`
              : 'Vagas livres'}
          </span>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          {evento.situacao === 'ATIVO' &&
            (confirmado ? (
              <button
                type="button"
                disabled={processando}
                onClick={() => onAlterarPresenca(evento, 'cancelar')}
                className="px-4 py-2 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
              >
                {processando ? 'Cancelando...' : 'Cancelar presença'}
              </button>
            ) : (
              <button
                type="button"
                disabled={processando}
                onClick={() => onAlterarPresenca(evento, 'confirmar')}
                className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-50 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                {processando ? 'Confirmando...' : 'Confirmar presença'}
              </button>
            ))}

          <button
            type="button"
            onClick={onFechar}
            className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-teal-dark transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}