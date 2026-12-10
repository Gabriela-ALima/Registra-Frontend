import type { Servico } from '../../../../tipos/servico';

export interface DiaGradeReserva {
  iso: string;
  diaSemana: string;
  diaMes: string;
}

export interface SlotReservaSelecionado {
  dataIso: string;
  dataFormatada: string;
  horario: string;
}

interface GradeDisponibilidadeReservaProps {
  servicoAtual: Servico | null;
  diasGrade: DiaGradeReserva[];
  horarios: string[];
  chavesOcupadas: Set<string>;
  slotSelecionado: SlotReservaSelecionado | null;
  observacao: string;
  salvando: boolean;
  onSelecionarSlot: (slot: SlotReservaSelecionado | null) => void;
  onChangeObservacao: (valor: string) => void;
  onConfirmar: () => void;
}

export function GradeDisponibilidadeReserva({
  servicoAtual,
  diasGrade,
  horarios,
  chavesOcupadas,
  slotSelecionado,
  observacao,
  salvando,
  onSelecionarSlot,
  onChangeObservacao,
  onConfirmar,
}: GradeDisponibilidadeReservaProps) {
  if (!servicoAtual) {
    return (
      <p className="text-xs text-slate-500 py-8 text-center">
        Cadastre ou ative um serviço para realizar reservas.
      </p>
    );
  }

  return (
    <>
      <div className="overflow-x-auto mt-4">
        <div className="min-w-[820px]">
          <div className="grid grid-cols-[72px_repeat(10,minmax(0,1fr))] gap-2 items-center mb-2">
            <span className="text-[11px] text-slate-400 font-medium">
              Horário
            </span>
            {diasGrade.map((dia) => (
              <div
                key={dia.iso}
                className="rounded-md bg-slate-100/90 py-2 px-1 text-center"
              >
                <span className="block text-[9px] font-semibold tracking-wider text-slate-400">
                  {dia.diaSemana}
                </span>
                <span className="block text-xs font-bold text-teal-dark mt-0.5">
                  {dia.diaMes}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {horarios.map((horario) => (
              <div
                key={horario}
                className="grid grid-cols-[72px_repeat(10,minmax(0,1fr))] gap-2 items-center"
              >
                <span className="text-[11px] font-medium text-slate-400">
                  {horario}
                </span>

                {diasGrade.map((dia) => {
                  const ocupado = chavesOcupadas.has(`${dia.iso}|${horario}`);
                  const selecionado =
                    slotSelecionado?.dataIso === dia.iso &&
                    slotSelecionado?.horario === horario;

                  const estilo = selecionado
                    ? 'bg-teal-primary text-white border-teal-primary cursor-pointer'
                    : ocupado
                      ? 'bg-rose-50 text-rose-600 border-rose-200/70 cursor-not-allowed'
                      : 'bg-emerald-50/90 hover:bg-emerald-100/90 text-teal-dark border-emerald-200/60 cursor-pointer';

                  return (
                    <button
                      key={`${dia.iso}-${horario}`}
                      type="button"
                      disabled={ocupado}
                      onClick={() =>
                        onSelecionarSlot(
                          selecionado
                            ? null
                            : {
                                dataIso: dia.iso,
                                dataFormatada: dia.diaMes,
                                horario,
                              },
                        )
                      }
                      className={`h-11 rounded-md border text-[11px] font-medium transition-colors flex items-center justify-center ${estilo}`}
                    >
                      {selecionado ? 'Selecionado' : ocupado ? 'Ocupado' : 'Livre'}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {slotSelecionado && (
        <div className="mt-4">
          <label
            htmlFor="observacao-reserva"
            className="block text-[11px] font-medium text-slate-500 mb-1"
          >
            Observação (opcional)
          </label>
          <input
            id="observacao-reserva"
            type="text"
            maxLength={500}
            value={observacao}
            onChange={(e) => onChangeObservacao(e.target.value)}
            placeholder="Ex.: confraternização em família ou treino"
            className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
          />
        </div>
      )}

      <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] text-slate-400 block">Seleção atual</span>
          <p className="text-xs font-semibold text-teal-dark mt-0.5">
            {slotSelecionado
              ? `${servicoAtual.nome} • ${slotSelecionado.dataFormatada} às ${slotSelecionado.horario}`
              : 'Escolha um horário livre'}
          </p>
        </div>

        <button
          type="button"
          disabled={!slotSelecionado || salvando}
          onClick={onConfirmar}
          className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          {salvando ? 'Confirmando...' : 'Confirmar reserva'}
        </button>
      </div>
    </>
  );
}