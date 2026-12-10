import type { Reserva, SituacaoReserva } from '../../../../tipos/reserva';
import {
  formatarDataCurta,
  formatarHorarioCurto,
} from '../../../../utils/formatadores';
import { SecaoAssociado } from '../card/SecaoAssociado';

interface TabelaReservasAssociadoProps {
  titulo: string;
  reservas: Reserva[];
  permitirCancelar?: boolean;
  cancelandoId?: number | null;
  onCancelar?: (reserva: Reserva) => void;
}

const ROTULO_SITUACAO: Record<SituacaoReserva, string> = {
  CONFIRMADA: 'Confirmada',
  PENDENTE: 'Pendente',
  CANCELADA: 'Cancelada',
};

const COR_SITUACAO: Record<SituacaoReserva, string> = {
  CONFIRMADA: 'text-teal-primary font-semibold',
  PENDENTE: 'text-amber-600 font-semibold',
  CANCELADA: 'text-slate-500 font-medium',
};

export function TabelaReservasAssociado({
  titulo,
  reservas,
  permitirCancelar = false,
  cancelandoId = null,
  onCancelar,
}: TabelaReservasAssociadoProps) {
  return (
    <SecaoAssociado>
      <h2 className="text-base font-bold text-teal-dark mb-4">{titulo}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/80 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-400">
              <th className="py-2.5 px-4 rounded-l-md">Serviço</th>
              <th className="py-2.5 px-4">Data</th>
              <th className="py-2.5 px-4">Horário</th>
              <th className="py-2.5 px-4">Status</th>
              <th className="py-2.5 px-4 rounded-r-md">Ação</th>
            </tr>
          </thead>

          {reservas.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={5} className="py-10 text-center text-xs text-slate-400">
                  Nenhuma reserva nesta seção.
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody className="divide-y divide-slate-100 text-xs">
              {reservas.map((reserva) => (
                <tr key={reserva.id}>
                  <td className="py-3.5 px-4 font-medium text-teal-dark">
                    {reserva.servico?.nome ?? 'Serviço'}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">
                    {formatarDataCurta(reserva.dataReserva)}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">
                    {formatarHorarioCurto(reserva.horario)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`text-[11px] ${COR_SITUACAO[reserva.situacao]}`}>
                      {ROTULO_SITUACAO[reserva.situacao]}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    {permitirCancelar && onCancelar ? (
                      <button
                        type="button"
                        disabled={cancelandoId === reserva.id}
                        onClick={() => onCancelar(reserva)}
                        className="text-[11px] font-medium text-rose-600 hover:underline disabled:opacity-60 cursor-pointer"
                      >
                        {cancelandoId === reserva.id ? 'Cancelando...' : 'Cancelar'}
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    </SecaoAssociado>
  );
}