import {
  classeSituacaoEvento,
  extrairDiaEMesCurto,
  formatarHorarioCurto,
  verificarPresencaConfirmada,
  type EventoAssociadoItem,
} from '../../../../utils/eventos';

interface CardEventoAssociadoProps {
  evento: EventoAssociadoItem;
  processando: boolean;
  onAlterarPresenca: (
    evento: EventoAssociadoItem,
    acao: 'confirmar' | 'cancelar',
  ) => void;
  onDetalhes: (id: number) => void;
}

export function CardEventoAssociado({
  evento,
  processando,
  onAlterarPresenca,
  onDetalhes,
}: CardEventoAssociadoProps) {
  const { dia, mesAno } = extrairDiaEMesCurto(evento.data);
  const confirmado = verificarPresencaConfirmada(evento);

  return (
    <article className="bg-white rounded-lg border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-12 h-14 rounded-md bg-teal-primary/10 text-teal-primary flex flex-col items-center justify-center shrink-0">
          <span className="text-sm font-bold leading-none">{dia}</span>
          <span className="text-[10px] font-medium mt-1">{mesAno}</span>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[10px] font-semibold tracking-[0.14em] uppercase ${classeSituacaoEvento(
                evento.situacao,
              )}`}
            >
              {evento.situacao}
            </span>
            {confirmado && (
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5">
                Presença confirmada
              </span>
            )}
          </div>

          <h2 className="text-sm font-bold text-teal-dark truncate mt-0.5">
            {evento.titulo}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            {evento.local} • {formatarHorarioCurto(evento.horario)}
          </p>
          <span className="text-[11px] font-medium text-teal-primary block mt-1">
            {evento.capacidadeMaxima !== null
              ? `Capacidade: ${evento.capacidadeMaxima} vagas`
              : 'Sem limite de vagas'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {evento.situacao === 'ATIVO' && (
          <button
            type="button"
            disabled={processando}
            onClick={() =>
              onAlterarPresenca(evento, confirmado ? 'cancelar' : 'confirmar')
            }
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
              confirmado
                ? 'border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700'
                : 'bg-teal-primary hover:bg-teal-hover text-white'
            }`}
          >
            {processando
              ? confirmado
                ? 'Cancelando...'
                : 'Confirmando...'
              : confirmado
                ? 'Cancelar presença'
                : 'Confirmar presença'}
          </button>
        )}

        <button
          type="button"
          onClick={() => onDetalhes(evento.id)}
          className="px-3.5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-teal-dark transition-colors whitespace-nowrap cursor-pointer"
        >
          Detalhes
        </button>
      </div>
    </article>
  );
}