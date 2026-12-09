import { useCallback, useEffect, useMemo, useState } from 'react';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { CardResumoAssociado } from '../associado/components/card/CardResumoAssociado';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';
import { ErroApi, requisitar } from '../../api/cliente';

type StatusReservaColaborador = 'Confirmada' | 'Pendente' | 'Cancelada';

interface ReservaColaboradorItem {
  id: string | number;
  espaco: string;
  solicitante: string;
  data: string;
  horario: string;
  observacao?: string;
  status: StatusReservaColaborador;
}

const ESPACOS_DISPONIVEIS = [
  'Quadra poliesportiva',
  'Quiosque com churrasqueira',
  'Auditório Principal',
  'Sala Multiuso 2',
];

const HORARIOS_DISPONIVEIS = [
  '08:00',
  '10:00',
  '14:00',
  '16:00',
  '18:00',
  '20:00',
];

export function ReservasColaborador() {
  const [reservas, setReservas] = useState<ReservaColaboradorItem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [processandoId, setProcessandoId] = useState<string | number | null>(
    null,
  );

  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<
    'Todos' | StatusReservaColaborador
  >('Todos');

  const [modalAberto, setModalAberto] = useState(false);
  const [espaco, setEspaco] = useState(ESPACOS_DISPONIVEIS[0]);
  const [solicitante, setSolicitante] = useState('');
  const [data, setData] = useState('');
  const [horario, setHorario] = useState(HORARIOS_DISPONIVEIS[0]);
  const [observacao, setObservacao] = useState('');
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  const recarregarReservas = useCallback(async () => {
    setCarregando(true);
    setErroCarga(null);
    try {
      const lista = await requisitar<ReservaColaboradorItem[]>('/reservas');
      setReservas(lista);
    } catch (excecao) {
      setErroCarga(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível carregar as reservas.',
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    let ativo = true;

    async function buscarInicial() {
      try {
        const lista = await requisitar<ReservaColaboradorItem[]>('/reservas');
        if (!ativo) return;
        setReservas(lista);
        setErroCarga(null);
      } catch (excecao) {
        if (!ativo) return;
        setErroCarga(
          excecao instanceof ErroApi
            ? excecao.mensagens.join(' ')
            : 'Não foi possível carregar as reservas.',
        );
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void buscarInicial();

    return () => {
      ativo = false;
    };
  }, []);

  function abrirModalNovaReserva() {
    setEspaco(ESPACOS_DISPONIVEIS[0]);
    setSolicitante('');
    setData('');
    setHorario(HORARIOS_DISPONIVEIS[0]);
    setObservacao('');
    setErroForm(null);
    setModalAberto(true);
  }

  async function handleCriarReserva(e: React.FormEvent) {
    e.preventDefault();

    if (!solicitante.trim() || !data.trim()) {
      setErroForm('Informe o solicitante e a data da reserva.');
      return;
    }

    const conflito = reservas.some(
      (r) =>
        r.espaco === espaco &&
        r.data === data.trim() &&
        r.horario === horario &&
        r.status !== 'Cancelada',
    );

    if (conflito) {
      setErroForm(
        'Já existe uma reserva ativa para este espaço, data e horário.',
      );
      return;
    }

    setSalvando(true);
    setErroForm(null);

    try {
      const criada = await requisitar<ReservaColaboradorItem>('/reservas', {
        metodo: 'POST',
        corpo: {
          espaco,
          solicitante: solicitante.trim(),
          data: data.trim(),
          horario,
          observacao: observacao.trim() || undefined,
          status: 'Confirmada',
        },
      });

      setReservas((anterior) => [criada, ...anterior]);
      setModalAberto(false);
      mostrarPopup(
        `Reserva criada: ${criada.espaco} em ${criada.data} às ${criada.horario}.`,
      );
    } catch (excecao) {
      setErroForm(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível criar a reserva.',
      );
    } finally {
      setSalvando(false);
    }
  }

  async function handleAtualizarStatus(
    reserva: ReservaColaboradorItem,
    novoStatus: StatusReservaColaborador,
  ) {
    setProcessandoId(reserva.id);
    try {
      const atualizada = await requisitar<ReservaColaboradorItem>(
        `/reservas/${reserva.id}`,
        {
          metodo: 'PATCH',
          corpo: { status: novoStatus },
        },
      );
      setReservas((anterior) =>
        anterior.map((r) => (r.id === reserva.id ? atualizada : r)),
      );
      mostrarPopup(
        `Reserva de ${atualizada.solicitante} (${atualizada.espaco}) marcada como ${atualizada.status.toLowerCase()}.`,
      );
    } catch (excecao) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível atualizar a reserva.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  const reservasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return reservas.filter((item) => {
      const bateStatus =
        filtroStatus === 'Todos' || item.status === filtroStatus;
      const bateBusca =
        !termo ||
        item.espaco.toLowerCase().includes(termo) ||
        item.solicitante.toLowerCase().includes(termo) ||
        item.data.includes(termo);

      return bateStatus && bateBusca;
    });
  }, [reservas, busca, filtroStatus]);

  const totalConfirmadas = reservas.filter(
    (r) => r.status === 'Confirmada',
  ).length;
  const totalPendentes = reservas.filter((r) => r.status === 'Pendente').length;

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div className="space-y-5">
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Reservas"
          titulo="Controle de reservas"
          subtitulo="Crie agendamentos internos, gerencie solicitações de espaços e acompanhe a ocupação."
          acao={
            <button
              type="button"
              onClick={abrirModalNovaReserva}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>+ Nova reserva</span>
            </button>
          }
        />

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <CardResumoAssociado
            rotulo="Reservas confirmadas"
            valor={totalConfirmadas}
            detalhe="Agendamentos ativos"
          />
          <CardResumoAssociado
            rotulo="Aguardando confirmação"
            valor={totalPendentes}
            detalhe="Pedidos de associados"
          />
          <CardResumoAssociado
            rotulo="Espaços disponíveis"
            valor={ESPACOS_DISPONIVEIS.length}
            detalhe="Ambientes cadastrados"
          />
        </section>

        <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por espaço, associado ou data"
            aria-label="Buscar reserva"
            className="flex-1 h-10 px-4 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
          />

          <select
            value={filtroStatus}
            onChange={(e) =>
              setFiltroStatus(
                e.target.value as 'Todos' | StatusReservaColaborador,
              )
            }
            aria-label="Filtrar por status"
            className="h-10 px-3.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-teal-dark focus:outline-none focus:border-teal-primary sm:w-36 cursor-pointer"
          >
            <option value="Todos">Todos</option>
            <option value="Confirmada">Confirmada</option>
            <option value="Pendente">Pendente</option>
            <option value="Cancelada">Cancelada</option>
          </select>
        </section>

        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-teal-dark">
            Agenda de espaços
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {reservasFiltradas.length}{' '}
            {reservasFiltradas.length === 1
              ? 'reserva encontrada'
              : 'reservas encontradas'}
          </p>

          {carregando && (
            <p className="py-10 text-center text-xs text-slate-400">
              Carregando reservas...
            </p>
          )}

          {!carregando && erroCarga && (
            <div
              role="alert"
              className="mt-5 flex items-center justify-between gap-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              <span>{erroCarga}</span>
              <button
                type="button"
                onClick={recarregarReservas}
                className="font-semibold underline cursor-pointer"
              >
                Tentar novamente
              </button>
            </div>
          )}

          {!carregando && !erroCarga && (
            <div className="overflow-x-auto mt-5">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/80 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-400">
                    <th className="py-3 px-4 rounded-l-md">Espaço</th>
                    <th className="py-3 px-4">Solicitante</th>
                    <th className="py-3 px-4">Data e horário</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 rounded-r-md">Ação</th>
                  </tr>
                </thead>

                {reservasFiltradas.length === 0 ? (
                  <tbody>
                    <tr>
                      <td
                        colSpan={5}
                        className="py-10 text-center text-xs text-slate-400"
                      >
                        Nenhuma reserva encontrada com os filtros atuais.
                      </td>
                    </tr>
                  </tbody>
                ) : (
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {reservasFiltradas.map((reserva) => {
                      const estaProcessando = processandoId === reserva.id;

                      return (
                        <tr key={reserva.id} className="hover:bg-slate-50/50">
                          <td className="py-4 px-4 align-top">
                            <span className="font-semibold text-teal-dark block">
                              {reserva.espaco}
                            </span>
                            {reserva.observacao && (
                              <span className="text-[11px] text-slate-400 block mt-0.5">
                                {reserva.observacao}
                              </span>
                            )}
                          </td>

                          <td className="py-4 px-4 align-top text-slate-600">
                            {reserva.solicitante}
                          </td>

                          <td className="py-4 px-4 align-top text-slate-600 whitespace-nowrap">
                            {reserva.data} • {reserva.horario}
                          </td>

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                                reserva.status === 'Confirmada'
                                  ? 'text-emerald-700'
                                  : reserva.status === 'Pendente'
                                    ? 'text-amber-700'
                                    : 'text-rose-600'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  reserva.status === 'Confirmada'
                                    ? 'bg-emerald-600'
                                    : reserva.status === 'Pendente'
                                      ? 'bg-amber-600'
                                      : 'bg-rose-600'
                                }`}
                              />
                              {reserva.status}
                            </span>
                          </td>

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <div className="flex items-center gap-3 text-[11px] font-medium">
                              {reserva.status === 'Pendente' && (
                                <button
                                  type="button"
                                  disabled={estaProcessando}
                                  onClick={() =>
                                    handleAtualizarStatus(reserva, 'Confirmada')
                                  }
                                  className="text-teal-primary hover:underline disabled:opacity-50 cursor-pointer"
                                >
                                  Confirmar
                                </button>
                              )}

                              {reserva.status !== 'Cancelada' ? (
                                <button
                                  type="button"
                                  disabled={estaProcessando}
                                  onClick={() =>
                                    handleAtualizarStatus(reserva, 'Cancelada')
                                  }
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
                    })}
                  </tbody>
                )}
              </table>
            </div>
          )}
        </section>
      </div>

      {modalAberto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-nova-reserva"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Associação Exemplo / Reservas
                </span>
                <h2
                  id="titulo-modal-nova-reserva"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  Nova reserva
                </h2>
              </div>

              <button
                type="button"
                disabled={salvando}
                onClick={() => setModalAberto(false)}
                aria-label="Fechar modal"
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCriarReserva} className="mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="espaco-reserva"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Espaço
                </label>
                <select
                  id="espaco-reserva"
                  value={espaco}
                  onChange={(e) => {
                    setEspaco(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark focus:outline-none focus:border-teal-primary cursor-pointer"
                >
                  {ESPACOS_DISPONIVEIS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="solicitante-reserva"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Associado ou responsável
                </label>
                <input
                  id="solicitante-reserva"
                  type="text"
                  value={solicitante}
                  onChange={(e) => {
                    setSolicitante(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  placeholder="Ex.: Mariana Costa ou Uso Interno"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="data-reserva"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Data
                  </label>
                  <input
                    id="data-reserva"
                    type="text"
                    value={data}
                    onChange={(e) => {
                      setData(e.target.value);
                      if (erroForm) setErroForm(null);
                    }}
                    placeholder="DD/MM/AAAA"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="horario-reserva"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Horário
                  </label>
                  <select
                    id="horario-reserva"
                    value={horario}
                    onChange={(e) => {
                      setHorario(e.target.value);
                      if (erroForm) setErroForm(null);
                    }}
                    className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark focus:outline-none focus:border-teal-primary cursor-pointer"
                  >
                    {HORARIOS_DISPONIVEIS.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="obs-reserva"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Observação (opcional)
                </label>
                <input
                  id="obs-reserva"
                  type="text"
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder="Ex.: Finalidade ou observação interna"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              {erroForm && (
                <p className="text-[11px] font-medium text-rose-600">
                  {erroForm}
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={salvando}
                  onClick={() => setModalAberto(false)}
                  className="px-3.5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {salvando ? 'Salvando...' : 'Confirmar reserva'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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