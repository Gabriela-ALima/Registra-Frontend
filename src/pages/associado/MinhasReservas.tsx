import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ErroApi } from '../../api/cliente';
import {
  cancelarReserva,
  criarReserva,
  listarReservas,
} from '../../api/reservas';
import { listarServicos } from '../../api/servicos';
import { useCarregar } from '../../hooks/useCarregar';
import type { Reserva, SituacaoReserva } from '../../tipos/reserva';
import { FooterAssociado } from './components/footer/FooterAssocaido';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';

type StatusSlot = 'livre' | 'ocupado';

interface LocationStateReservas {
  servicoId?: number;
  servicoNome?: string;
  espacoSelecionadoId?: number | string;
  espacoNome?: string;
}

const HORARIOS_GRADE = ['08:00', '10:00', '14:00', '16:00', '18:00', '20:00'];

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

function normalizarDataIso(dataValor: string): string {
  return dataValor.slice(0, 10);
}

function formatarDataCurta(dataIso: string): string {
  const parte = normalizarDataIso(dataIso);
  const partes = parte.split('-');
  if (partes.length === 3) {
    const [, mes, dia] = partes;
    return `${dia}/${mes}`;
  }
  return parte;
}

function formatarHorarioCurto(horario: string): string {
  return horario.slice(0, 5);
}

function rotuloSituacaoReserva(situacao: SituacaoReserva): string {
  switch (situacao) {
    case 'CONFIRMADA':
      return 'Confirmada';
    case 'PENDENTE':
      return 'Pendente';
    case 'CANCELADA':
      return 'Cancelada';
  }
}

export function MinhasReservas() {
  const location = useLocation();
  const state = (location.state as LocationStateReservas | null) ?? null;

  const diasGrade = useMemo(() => gerarProximosDias(10), []);

  const {
    dados: servicosCarregados,
    erro: erroServicos,
    carregando: carregandoServicos,
    recarregar: recarregarServicos,
  } = useCarregar(listarServicos);

  const {
    dados: reservasCarregadas,
    erro: erroReservas,
    carregando: carregandoReservas,
    recarregar: recarregarReservas,
  } = useCarregar(listarReservas);

  const servicosAtivos = useMemo(
    () => (servicosCarregados ?? []).filter((item) => item.ativo),
    [servicosCarregados],
  );

  const [servicoIdManual, setServicoIdManual] = useState<number | null>(null);
  const [slotSelecionado, setSlotSelecionado] = useState<{
    dataIso: string;
    dataFormatada: string;
    horario: string;
  } | null>(null);
  const [observacao, setObservacao] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  const servicoSelecionadoId = useMemo(() => {
    if (servicosAtivos.length === 0) {
      return null;
    }

    if (
      servicoIdManual !== null &&
      servicosAtivos.some((s) => s.id === servicoIdManual)
    ) {
      return servicoIdManual;
    }

    const idDoState = Number(state?.servicoId ?? state?.espacoSelecionadoId);
    if (
      Number.isFinite(idDoState) &&
      idDoState > 0 &&
      servicosAtivos.some((s) => s.id === idDoState)
    ) {
      return idDoState;
    }

    return servicosAtivos[0].id;
  }, [
    servicosAtivos,
    servicoIdManual,
    state?.servicoId,
    state?.espacoSelecionadoId,
  ]);

  const servicoAtual =
    servicosAtivos.find((s) => s.id === servicoSelecionadoId) ?? null;

  const listaReservas = reservasCarregadas ?? [];

  const chavesOcupadas = useMemo(() => {
    const conjunto = new Set<string>();
    if (!servicoAtual) return conjunto;

    for (const reserva of listaReservas) {
      if (
        reserva.servico?.id === servicoAtual.id &&
        reserva.situacao !== 'CANCELADA'
      ) {
        const dataChave = normalizarDataIso(reserva.dataReserva);
        const horaChave = formatarHorarioCurto(reserva.horario);
        conjunto.add(`${dataChave}|${horaChave}`);
      }
    }

    return conjunto;
  }, [listaReservas, servicoAtual]);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  function obterStatusSlot(dataIso: string, horario: string): StatusSlot {
    return chavesOcupadas.has(`${dataIso}|${horario}`) ? 'ocupado' : 'livre';
  }

  function handleTrocarServico(novoId: number) {
    setServicoIdManual(novoId);
    setSlotSelecionado(null);
  }

  async function handleConfirmarReserva() {
    if (!servicoAtual || !slotSelecionado || salvando) return;

    setSalvando(true);
    try {
      await criarReserva({
        servicoId: servicoAtual.id,
        dataReserva: slotSelecionado.dataIso,
        horario: slotSelecionado.horario,
        observacao: observacao.trim() ? observacao.trim() : null,
      });

      setSlotSelecionado(null);
      setObservacao('');
      await recarregarReservas();
      mostrarPopup(
        `Reserva solicitada: ${servicoAtual.nome} em ${slotSelecionado.dataFormatada} às ${slotSelecionado.horario}.`,
      );
    } catch (excecao: unknown) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível criar a reserva.',
      );
    } finally {
      setSalvando(false);
    }
  }

  async function handleCancelarReserva(reserva: Reserva) {
    if (cancelandoId !== null) return;

    setCancelandoId(reserva.id);
    try {
      await cancelarReserva(reserva.id);
      await recarregarReservas();
      mostrarPopup(
        `Reserva de ${reserva.servico?.nome ?? 'serviço'} (${formatarDataCurta(reserva.dataReserva)}) cancelada.`,
      );
    } catch (excecao: unknown) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível cancelar a reserva.',
      );
    } finally {
      setCancelandoId(null);
    }
  }

  const proximasReservas = listaReservas.filter(
    (r) => r.situacao !== 'CANCELADA',
  );
  const historicoReservas = listaReservas.filter(
    (r) => r.situacao === 'CANCELADA',
  );

  const carregando = carregandoServicos || carregandoReservas;
  const erroGeral = erroServicos || erroReservas;

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div className="space-y-6">
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Agendamentos"
          titulo="Minhas reservas"
          subtitulo="Consulte horários, faça reservas e acompanhe a utilização dos espaços."
        />

        {carregando && (
          <section className="bg-white rounded-lg border border-slate-200/80 p-6">
            <p className="text-sm text-slate-600">
              Carregando serviços e reservas...
            </p>
          </section>
        )}

        {erroGeral && !carregando && (
          <section className="bg-white rounded-lg border border-slate-200/80 p-6 flex flex-col gap-3">
            <p className="text-sm text-red-600">{erroGeral}</p>
            <div>
              <button
                type="button"
                onClick={() => {
                  recarregarServicos();
                  recarregarReservas();
                }}
                className="bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
              >
                Tentar novamente
              </button>
            </div>
          </section>
        )}

        {!carregando && !erroGeral && (
          <>
            <section className="bg-white rounded-lg border border-slate-200/80 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-teal-dark">
                    Calendário de disponibilidade
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Selecione um serviço e consulte os próximos horários.
                  </p>
                </div>

                <div className="w-full sm:w-64">
                  <label
                    htmlFor="select-espaco-reserva"
                    className="block text-[11px] font-medium text-slate-500 mb-1"
                  >
                    Espaço ou serviço
                  </label>
                  <select
                    id="select-espaco-reserva"
                    disabled={servicosAtivos.length === 0}
                    value={servicoAtual?.id ?? ''}
                    onChange={(e) => handleTrocarServico(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark font-medium focus:outline-none focus:border-teal-primary cursor-pointer disabled:opacity-60"
                  >
                    {servicosAtivos.length === 0 ? (
                      <option value="">Nenhum serviço disponível</option>
                    ) : (
                      servicosAtivos.map((servico) => (
                        <option key={servico.id} value={servico.id}>
                          {servico.nome}
                        </option>
                      ))
                    )}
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
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-teal-primary" />
                  Selecionado
                </span>
              </div>

              {!servicoAtual ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  Cadastre ou ative um serviço para realizar reservas.
                </p>
              ) : (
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
                        {HORARIOS_GRADE.map((horario) => (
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
                                          },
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
                        onChange={(e) => setObservacao(e.target.value)}
                        placeholder="Ex.: confraternização em família ou treino"
                        className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                      />
                    </div>
                  )}

                  <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[11px] text-slate-400 block">
                        Seleção atual
                      </span>
                      {slotSelecionado ? (
                        <p className="text-xs font-semibold text-teal-dark mt-0.5">
                          {servicoAtual.nome} • {slotSelecionado.dataFormatada}{' '}
                          às {slotSelecionado.horario}
                        </p>
                      ) : (
                        <p className="text-xs font-semibold text-teal-dark mt-0.5">
                          Escolha um horário livre
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!slotSelecionado || salvando}
                      onClick={handleConfirmarReserva}
                      className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {salvando ? 'Confirmando...' : 'Confirmar reserva'}
                    </button>
                  </div>
                </>
              )}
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
                            {reserva.servico?.nome ?? 'Serviço'}
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {formatarDataCurta(reserva.dataReserva)}
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {formatarHorarioCurto(reserva.horario)}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-[11px] font-semibold ${
                                reserva.situacao === 'CONFIRMADA'
                                  ? 'text-teal-primary'
                                  : 'text-amber-600'
                              }`}
                            >
                              {rotuloSituacaoReserva(reserva.situacao)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              disabled={cancelandoId === reserva.id}
                              onClick={() => handleCancelarReserva(reserva)}
                              className="text-[11px] font-medium text-rose-600 hover:underline disabled:opacity-60 cursor-pointer"
                            >
                              {cancelandoId === reserva.id
                                ? 'Cancelando...'
                                : 'Cancelar'}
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
                            {reserva.servico?.nome ?? 'Serviço'}
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {formatarDataCurta(reserva.dataReserva)}
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {formatarHorarioCurto(reserva.horario)}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="text-[11px] font-medium text-slate-500">
                              {rotuloSituacaoReserva(reserva.situacao)}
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
          </>
        )}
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