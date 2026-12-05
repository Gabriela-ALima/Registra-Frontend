import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';
import { FooterAssociado } from './components/footer/FooterAssocaido';

type StatusSlot = 'livre' | 'ocupado' | 'indisponivel';

interface ConfigEspaco {
  id: string;
  nome: string;
  horarios: string[];
  slotsIndisponiveisPadrao: string[];
  slotsOcupadosPadrao: string[]; 
}

interface ReservaItem {
  id: string;
  espacoId: string;
  servico: string;
  dataIso: string;
  dataFormatada: string;
  horario: string;
  status: 'Confirmada' | 'Cancelada' | 'Concluída';
  secao: 'proximas' | 'historico';
}

interface LocationStateReservas {
  espacoSelecionadoId?: string;
  espacoNome?: string;
}

const ESPACOS_RESERVA: ConfigEspaco[] = [
  {
    id: 'quadra-poliesportiva',
    nome: 'Quadra poliesportiva',
    horarios: ['08:00', '10:00', '14:00', '16:00', '18:00', '20:00'],
    slotsIndisponiveisPadrao: [],
    slotsOcupadosPadrao: [],
  },
  {
    id: 'quiosque-churrasqueira',
    nome: 'Quiosque com churrasqueira',
    horarios: ['08:00', '10:00', '14:00', '16:00', '18:00', '20:00'],
    slotsIndisponiveisPadrao: [],
    slotsOcupadosPadrao: [],
  },
];

function gerarProximosDias(quantidade: number) {
  const diasSemana = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  return Array.from({ length: quantidade }, (_, indice) => {
    const data = new Date(hoje);
    data.setDate(hoje.getDate() + indice);

    const ano = data.getFullYear();
    const mesNum = String(data.getMonth() + 1).padStart(2, '0');
    const diaNum = String(data.getDate()).padStart(2, '0');

    return {
      iso: `${ano}-${mesNum}-${diaNum}`,
      diaSemana: diasSemana[data.getDay()],
      diaMes: `${diaNum}/${mesNum}`,
    };
  });
}

export function MinhasReservas() {
  const location = useLocation();
  const state = (location.state as LocationStateReservas | null) ?? null;

  const diasGrade = useMemo(() => gerarProximosDias(10), []);

  const [espacoId, setEspacoId] = useState<string>(() => {
    if (
      state?.espacoSelecionadoId &&
      ESPACOS_RESERVA.some((e) => e.id === state.espacoSelecionadoId)
    ) {
      return state.espacoSelecionadoId;
    }
    return ESPACOS_RESERVA[0].id;
  });

  useEffect(() => {
    if (
      state?.espacoSelecionadoId &&
      ESPACOS_RESERVA.some((e) => e.id === state.espacoSelecionadoId)
    ) {
      setEspacoId(state.espacoSelecionadoId);
      setSlotSelecionado(null);
    }
  }, [state?.espacoSelecionadoId]);

  const [ocupadosPorEspaco, setOcupadosPorEspaco] = useState<
    Record<string, string[]>
  >(() => {
    const inicial: Record<string, string[]> = {};
    for (const espaco of ESPACOS_RESERVA) {
      inicial[espaco.id] = [...espaco.slotsOcupadosPadrao];
    }
    return inicial;
  });

  const [slotSelecionado, setSlotSelecionado] = useState<{
    dataIso: string;
    dataFormatada: string;
    horario: string;
  } | null>(null);

  const [reservas, setReservas] = useState<ReservaItem[]>([]);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  const espacoAtual =
    ESPACOS_RESERVA.find((e) => e.id === espacoId) ?? ESPACOS_RESERVA[0];

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  function obterStatusSlot(dataIso: string, horario: string): StatusSlot {
    const chave = `${dataIso}|${horario}`;
    if (espacoAtual.slotsIndisponiveisPadrao.includes(chave)) {
      return 'indisponivel';
    }
    if ((ocupadosPorEspaco[espacoAtual.id] ?? []).includes(chave)) {
      return 'ocupado';
    }
    return 'livre';
  }

  function handleTrocarEspaco(novoId: string) {
    setEspacoId(novoId);
    setSlotSelecionado(null);
  }

  function handleConfirmarReserva() {
    if (!slotSelecionado) return;

    const chave = `${slotSelecionado.dataIso}|${slotSelecionado.horario}`;

    setOcupadosPorEspaco((anterior) => ({
      ...anterior,
      [espacoAtual.id]: [...(anterior[espacoAtual.id] ?? []), chave],
    }));

    const novaReserva: ReservaItem = {
      id: `${Date.now()}`,
      espacoId: espacoAtual.id,
      servico: espacoAtual.nome,
      dataIso: slotSelecionado.dataIso,
      dataFormatada: slotSelecionado.dataFormatada,
      horario: slotSelecionado.horario,
      status: 'Confirmada',
      secao: 'proximas',
    };

    setReservas((anterior) => [novaReserva, ...anterior]);
    setSlotSelecionado(null);
    mostrarPopup(
      `Reserva confirmada: ${espacoAtual.nome} em ${slotSelecionado.dataFormatada} às ${slotSelecionado.horario}.`
    );
  }

  function handleCancelarReserva(reserva: ReservaItem) {
    const chave = `${reserva.dataIso}|${reserva.horario}`;

    setOcupadosPorEspaco((anterior) => ({
      ...anterior,
      [reserva.espacoId]: (anterior[reserva.espacoId] ?? []).filter(
        (item) => item !== chave
      ),
    }));

    setReservas((anterior) =>
      anterior.map((item) =>
        item.id === reserva.id
          ? { ...item, status: 'Cancelada', secao: 'historico' }
          : item
      )
    );

    mostrarPopup(`Reserva de ${reserva.servico} (${reserva.dataFormatada}) cancelada.`);
  }

  const proximasReservas = reservas.filter((r) => r.secao === 'proximas');
  const historicoReservas = reservas.filter((r) => r.secao === 'historico');

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div className="space-y-6">
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Agendamentos"
          titulo="Minhas reservas"
          subtitulo="Consulte horários, faça reservas e acompanhe a utilização dos espaços."
        />

        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-teal-dark">
                Calendário de disponibilidade
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Selecione um espaço e consulte os próximos horários.
              </p>
            </div>

            <div className="w-full sm:w-56">
              <label
                htmlFor="select-espaco-reserva"
                className="block text-[11px] font-medium text-slate-500 mb-1"
              >
                Espaço ou serviço
              </label>
              <select
                id="select-espaco-reserva"
                value={espacoAtual.id}
                onChange={(e) => handleTrocarEspaco(e.target.value)}
                className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark font-medium focus:outline-none focus:border-teal-primary cursor-pointer"
              >
                {ESPACOS_RESERVA.map((espaco) => (
                  <option key={espaco.id} value={espaco.id}>
                    {espaco.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-5 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-100 border border-emerald-200" />
              Livre
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-rose-100 border border-rose-200" />
              Ocupado
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-slate-200 border border-slate-300" />
              Indisponível
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-teal-primary" />
              Selecionado
            </span>
          </div>

          <div className="overflow-x-auto mt-4">
            <div className="min-w-[820px]">
              {/* Cabeçalho dos dias */}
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

              {/* Linhas de horários */}
              <div className="space-y-2">
                {espacoAtual.horarios.map((horario) => (
                  <div
                    key={horario}
                    className="grid grid-cols-[72px_repeat(10,minmax(0,1fr))] gap-2 items-center"
                  >
                    <span className="text-[11px] font-medium text-slate-400">
                      {horario}
                    </span>

                    {diasGrade.map((dia) => {
                      const status = obterStatusSlot(dia.iso, horario);
                      const selecionado =
                        slotSelecionado?.dataIso === dia.iso &&
                        slotSelecionado?.horario === horario;

                      let classeBotao =
                        'bg-emerald-50/90 hover:bg-emerald-100/90 text-teal-dark border border-emerald-200/60 cursor-pointer';
                      let rotulo = 'Livre';
                      let desabilitado = false;

                      if (selecionado) {
                        classeBotao =
                          'bg-teal-primary text-white border border-teal-primary cursor-pointer';
                        rotulo = 'Selecionado';
                      } else if (status === 'ocupado') {
                        classeBotao =
                          'bg-rose-50 text-rose-600 border border-rose-200/70 cursor-not-allowed';
                        rotulo = 'Ocupado';
                        desabilitado = true;
                      } else if (status === 'indisponivel') {
                        classeBotao =
                          'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed';
                        rotulo = 'Indisp.';
                        desabilitado = true;
                      }

                      return (
                        <button
                          key={`${dia.iso}-${horario}`}
                          type="button"
                          disabled={desabilitado}
                          onClick={() =>
                            setSlotSelecionado(
                              selecionado
                                ? null
                                : {
                                    dataIso: dia.iso,
                                    dataFormatada: dia.diaMes,
                                    horario,
                                  }
                            )
                          }
                          className={`h-11 rounded-md text-[11px] font-medium transition-colors flex items-center justify-center ${classeBotao}`}
                        >
                          {rotulo}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] text-slate-400 block">
                Seleção atual
              </span>
              {slotSelecionado ? (
                <p className="text-xs font-semibold text-teal-dark mt-0.5">
                  {espacoAtual.nome} • {slotSelecionado.dataFormatada} às{' '}
                  {slotSelecionado.horario}
                </p>
              ) : (
                <p className="text-xs font-semibold text-teal-dark mt-0.5">
                  Escolha um horário livre
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={!slotSelecionado}
              onClick={handleConfirmarReserva}
              className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Confirmar reserva
            </button>
          </div>
        </section>

        {/* Próximas reservas */}
        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-teal-dark mb-4">
            Próximas reservas
          </h2>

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

              {proximasReservas.length === 0 ? (
                <tbody>
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      Nenhuma reserva nesta seção.
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-slate-100 text-xs">
                  {proximasReservas.map((reserva) => (
                    <tr key={reserva.id}>
                      <td className="py-3.5 px-4 font-medium text-teal-dark">
                        {reserva.servico}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {reserva.dataFormatada}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {reserva.horario}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-[11px] font-semibold text-teal-primary">
                          {reserva.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleCancelarReserva(reserva)}
                          className="text-[11px] font-medium text-rose-600 hover:underline cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              )}
            </table>
          </div>
        </section>

        {/* Histórico de reservas */}
        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-teal-dark mb-4">
            Histórico de reservas
          </h2>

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

              {historicoReservas.length === 0 ? (
                <tbody>
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      Nenhuma reserva nesta seção.
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-slate-100 text-xs">
                  {historicoReservas.map((reserva) => (
                    <tr key={reserva.id}>
                      <td className="py-3.5 px-4 font-medium text-teal-dark">
                        {reserva.servico}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {reserva.dataFormatada}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {reserva.horario}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-[11px] font-medium text-slate-500">
                          {reserva.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[11px] text-slate-400">
                        —
                      </td>
                    </tr>
                  ))}
                </tbody>
              )}
            </table>
          </div>
        </section>
      </div>

      {popupMensagem && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-teal-dark text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg border border-white/10"
        >
          {popupMensagem}
        </div>
      )}

      <FooterAssociado />
    </div>
  );
}