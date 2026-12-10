import { formatarDataPtBr } from '../../../utils/formatadores';
import type { ServicoApi } from './modal/ModalNovoServico';

export type SituacaoReserva = 'PENDENTE' | 'CONFIRMADA' | 'CANCELADA';

export interface ReservaEntidadeApi {
  id: number;
  servico?: ServicoApi | null;
  servicoId?: number;
  associado?: { id?: number; nomeCompleto?: string; nome?: string } | null;
  associadoId?: number;
  dataReserva: string;
  horario: string;
  observacao: string | null;
  situacao: SituacaoReserva;
}

const ESTILO: Record<SituacaoReserva, { rotulo: string; texto: string; ponto: string }> = {
  CONFIRMADA: { rotulo: 'Confirmada', texto: 'text-emerald-700', ponto: 'bg-emerald-600' },
  PENDENTE: { rotulo: 'Pendente', texto: 'text-amber-700', ponto: 'bg-amber-600' },
  CANCELADA: { rotulo: 'Cancelada', texto: 'text-rose-600', ponto: 'bg-rose-600' },
};

interface Props {
  reserva: ReservaEntidadeApi;
  servico: ServicoApi;
  solicitante: string;
  ocupada: boolean;
  onConfirmar: (r: ReservaEntidadeApi) => void;
  onCancelar: (r: ReservaEntidadeApi) => void;
}

export function LinhaReservaColaborador({
  reserva,
  servico,
  solicitante,
  ocupada,
  onConfirmar,
  onCancelar,
}: Props) {
  const est = ESTILO[reserva.situacao];
  const detalhe = [
    servico.local,
    servico.capacidade ? `Capacidade: ${servico.capacidade}` : null,
  ]
    .filter(Boolean)
    .join(' • ');

  return (
    <tr className="hover:bg-slate-50/50">
      <td className="py-4 px-4 align-top">
        <span className="font-semibold text-teal-dark block">{servico.nome}</span>
        {detalhe && <span className="text-[11px] text-slate-500 block mt-0.5">{detalhe}</span>}
        {reserva.observacao && (
          <span className="text-[11px] text-slate-400 block mt-0.5">{reserva.observacao}</span>
        )}
      </td>
      <td className="py-4 px-4 align-top text-slate-600">{solicitante}</td>
      <td className="py-4 px-4 align-top text-slate-600 whitespace-nowrap">
        {formatarDataPtBr(reserva.dataReserva)} • {reserva.horario}
      </td>
      <td className="py-4 px-4 align-top whitespace-nowrap">
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${est.texto}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${est.ponto}`} />
          {est.rotulo}
        </span>
      </td>
      <td className="py-4 px-4 align-top whitespace-nowrap">
        <div className="flex items-center gap-3 text-[11px] font-medium">
          {reserva.situacao === 'PENDENTE' && (
            <button
              type="button"
              disabled={ocupada}
              onClick={() => onConfirmar(reserva)}
              className="text-teal-primary hover:underline disabled:opacity-50 cursor-pointer"
            >
              Confirmar
            </button>
          )}
          {reserva.situacao !== 'CANCELADA' ? (
            <button
              type="button"
              disabled={ocupada}
              onClick={() => onCancelar(reserva)}
              className="text-rose-600 hover:underline disabled:opacity-50 cursor-pointer"
            >
              Cancelar
            </button>
          ) : (
            <span className="text-slate-400">—</span>
          )}
        </div>
      </td>
    </tr>
  );
}