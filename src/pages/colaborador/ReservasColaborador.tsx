import { useCallback, useEffect, useMemo, useState } from 'react';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { CardResumoAssociado } from '../associado/components/card/CardResumoAssociado';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';
import { ErroApi, requisitar } from '../../api/cliente';

type SituacaoReserva = 'PENDENTE' | 'CONFIRMADA' | 'CANCELADA';

interface ServicoApi {
  id: number;
  nome: string;
  descricao?: string | null;
  local?: string | null;
  capacidade?: number | null;
  ativo?: boolean;
}

interface AssociadoVinculado {
  id?: number;
  nomeCompleto?: string;
  nome?: string;
}

interface ReservaEntidadeApi {
  id: number;
  servico?: ServicoApi | null;
  servicoId?: number;
  associado?: AssociadoVinculado | null;
  associadoId?: number;
  dataReserva: string;
  horario: string;
  observacao: string | null;
  situacao: SituacaoReserva;
  createdAt?: string;
  updatedAt?: string;
}

function normalizarDataIso(valor?: string): string {
  if (!valor) return '';
  return valor.slice(0, 10);
}

function formatarDataBr(valor?: string): string {
  const limpa = normalizarDataIso(valor);
  if (/^\d{4}-\d{2}-\d{2}$/.test(limpa)) {
    const [ano, mes, dia] = limpa.split('-');
    return `${dia}/${mes}/${ano}`;
  }
  return valor || '—';
}

function rotuloSituacao(situacao: SituacaoReserva): string {
  switch (situacao) {
    case 'CONFIRMADA':
      return 'Confirmada';
    case 'CANCELADA':
      return 'Cancelada';
    default:
      return 'Pendente';
  }
}

function obterNomeSolicitante(reserva: ReservaEntidadeApi): string {
  if (reserva.associado?.nomeCompleto) return reserva.associado.nomeCompleto;
  if (reserva.associado?.nome) return reserva.associado.nome;
  if (reserva.associadoId) return `Associado #${reserva.associadoId}`;
  return 'Associado não informado';
}

function obterServicoInfo(
  reserva: ReservaEntidadeApi,
  servicos: ServicoApi[],
): ServicoApi | { id?: number; nome: string; local?: string | null; capacidade?: number | null; descricao?: string | null; ativo?: boolean } {
  if (reserva.servico) {
    return reserva.servico;
  }
  if (reserva.servicoId !== undefined) {
    const encontrado = servicos.find((s) => s.id === reserva.servicoId);
    if (encontrado) return encontrado;
    return { id: reserva.servicoId, nome: `Serviço #${reserva.servicoId}` };
  }
  return { nome: 'Espaço / Serviço' };
}

export function ReservasColaborador() {
  const [reservas, setReservas] = useState<ReservaEntidadeApi[]>([]);
  const [servicos, setServicos] = useState<ServicoApi[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<'Todos' | SituacaoReserva>(
    'Todos',
  );

  const [modalAberto, setModalAberto] = useState(false);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [local, setLocal] = useState('');
  const [capacidade, setCapacidade] = useState('');
  const [ativo, setAtivo] = useState(true);
  const [salvandoServico, setSalvandoServico] = useState(false);
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  const carregarDados = useCallback(async () => {
    setCarregando(true);
    setErroCarga(null);
    try {
      const [listaReservas, listaServicos] = await Promise.all([
        requisitar<ReservaEntidadeApi[]>('/reservas'),
        requisitar<ServicoApi[]>('/servicos').catch(() => [] as ServicoApi[]),
      ]);
      setReservas(listaReservas);
      setServicos(listaServicos);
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
    let ativoEfeito = true;

    async function buscarInicial() {
      try {
        const [listaReservas, listaServicos] = await Promise.all([
          requisitar<ReservaEntidadeApi[]>('/reservas'),
          requisitar<ServicoApi[]>('/servicos').catch(
            () => [] as ServicoApi[],
          ),
        ]);
        if (!ativoEfeito) return;
        setReservas(listaReservas);
        setServicos(listaServicos);
        setErroCarga(null);
      } catch (excecao) {
        if (!ativoEfeito) return;
        setErroCarga(
          excecao instanceof ErroApi
            ? excecao.mensagens.join(' ')
            : 'Não foi possível carregar as reservas.',
        );
      } finally {
        if (ativoEfeito) {
          setCarregando(false);
        }
      }
    }

    void buscarInicial();

    return () => {
      ativoEfeito = false;
    };
  }, []);

  function abrirModalNovoServico() {
    setNome('');
    setDescricao('');
    setLocal('');
    setCapacidade('');
    setAtivo(true);
    setErroForm(null);
    setModalAberto(true);
  }

  async function handleCriarServico(e: React.FormEvent) {
    e.preventDefault();

    const nomeLimpo = nome.trim();
    if (!nomeLimpo) {
      setErroForm('O nome do espaço/serviço é obrigatório.');
      return;
    }

    if (nomeLimpo.length > 150) {
      setErroForm('O nome deve ter no máximo 150 caracteres.');
      return;
    }

    const descricaoLimpa = descricao.trim();
    if (descricaoLimpa.length > 500) {
      setErroForm('A descrição deve ter no máximo 500 caracteres.');
      return;
    }

    const localLimpo = local.trim();
    if (localLimpo.length > 150) {
      setErroForm('O local deve ter no máximo 150 caracteres.');
      return;
    }

    let capacidadeNum: number | null | undefined = undefined;
    if (capacidade.trim()) {
      const parsed = Number(capacidade.trim());
      if (!Number.isInteger(parsed) || parsed < 1) {
        setErroForm('A capacidade deve ser um número inteiro de pelo menos 1.');
        return;
      }
      capacidadeNum = parsed;
    }

    setSalvandoServico(true);
    setErroForm(null);

    try {
      const criado = await requisitar<ServicoApi>('/servicos', {
        metodo: 'POST',
        corpo: {
          nome: nomeLimpo,
          descricao: descricaoLimpa || null,
          local: localLimpo || null,
          capacidade: capacidadeNum ?? null,
          ativo,
        },
      });

      setServicos((anterior) => [criado, ...anterior]);
      setModalAberto(false);
      mostrarPopup(`Espaço/serviço "${criado.nome}" cadastrado.`);
    } catch (excecao) {
      setErroForm(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível cadastrar o espaço/serviço.',
      );
    } finally {
      setSalvandoServico(false);
    }
  }

  async function handleConfirmarReserva(reserva: ReservaEntidadeApi) {
    setProcessandoId(reserva.id);
    try {
      const atualizada = await requisitar<ReservaEntidadeApi>(
        `/reservas/${reserva.id}/confirmar`,
        {
          metodo: 'PATCH',
        },
      );
      setReservas((anterior) =>
        anterior.map((r) =>
          r.id === reserva.id
            ? { ...r, ...atualizada, situacao: 'CONFIRMADA' }
            : r,
        ),
      );
      mostrarPopup(
        `Reserva de ${obterNomeSolicitante(reserva)} confirmada.`,
      );
    } catch (excecao) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível confirmar a reserva.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  async function handleCancelarReserva(reserva: ReservaEntidadeApi) {
    setProcessandoId(reserva.id);
    try {
      await requisitar<void>(`/reservas/${reserva.id}`, {
        metodo: 'DELETE',
      });
      setReservas((anterior) =>
        anterior.map((r) =>
          r.id === reserva.id ? { ...r, situacao: 'CANCELADA' } : r,
        ),
      );
      mostrarPopup(
        `Reserva de ${obterNomeSolicitante(reserva)} cancelada.`,
      );
    } catch (excecao) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível cancelar a reserva.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  const reservasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return reservas.filter((item) => {
      const bateStatus =
        filtroStatus === 'Todos' || item.situacao === filtroStatus;
      const nomeSol = obterNomeSolicitante(item).toLowerCase();
      const srv = obterServicoInfo(item, servicos);
      const dataBr = formatarDataBr(item.dataReserva);
      const dataIso = normalizarDataIso(item.dataReserva);

      const bateBusca =
        !termo ||
        nomeSol.includes(termo) ||
        srv.nome.toLowerCase().includes(termo) ||
        (srv.local ?? '').toLowerCase().includes(termo) ||
        dataBr.includes(termo) ||
        dataIso.includes(termo);

      return bateStatus && bateBusca;
    });
  }, [reservas, servicos, busca, filtroStatus]);

  const totalConfirmadas = reservas.filter(
    (r) => r.situacao === 'CONFIRMADA',
  ).length;
  const totalPendentes = reservas.filter(
    (r) => r.situacao === 'PENDENTE',
  ).length;

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div className="space-y-5">
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Reservas"
          titulo="Controle de reservas"
          subtitulo="Gerencie solicitações de reservas, cadastre novos espaços ou serviços e acompanhe a ocupação."
          acao={
            <button
              type="button"
              onClick={abrirModalNovoServico}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>+ Novo espaço / serviço</span>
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
            rotulo="Espaços e serviços"
            valor={servicos.length}
            detalhe="Cadastrados no sistema"
          />
        </section>

        <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por espaço, local, solicitante ou data"
            aria-label="Buscar reserva"
            className="flex-1 h-10 px-4 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
          />

          <select
            value={filtroStatus}
            onChange={(e) =>
              setFiltroStatus(e.target.value as 'Todos' | SituacaoReserva)
            }
            aria-label="Filtrar por situação"
            className="h-10 px-3.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-teal-dark focus:outline-none focus:border-teal-primary sm:w-36 cursor-pointer"
          >
            <option value="Todos">Todos</option>
            <option value="CONFIRMADA">Confirmada</option>
            <option value="PENDENTE">Pendente</option>
            <option value="CANCELADA">Cancelada</option>
          </select>
        </section>

        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-teal-dark">
            Agenda de reservas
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
                onClick={carregarDados}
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
                    <th className="py-3 px-4 rounded-l-md">Espaço / Serviço</th>
                    <th className="py-3 px-4">Solicitante</th>
                    <th className="py-3 px-4">Data e horário</th>
                    <th className="py-3 px-4">Situação</th>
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
                      const srv = obterServicoInfo(reserva, servicos);

                      return (
                        <tr key={reserva.id} className="hover:bg-slate-50/50">
                          <td className="py-4 px-4 align-top">
                            <span className="font-semibold text-teal-dark block">
                              {srv.nome}
                            </span>
                            {(srv.local || srv.capacidade) && (
                              <span className="text-[11px] text-slate-500 block mt-0.5">
                                {[
                                  srv.local,
                                  srv.capacidade
                                    ? `Capacidade: ${srv.capacidade}`
                                    : null,
                                ]
                                  .filter(Boolean)
                                  .join(' • ')}
                              </span>
                            )}
                            {reserva.observacao && (
                              <span className="text-[11px] text-slate-400 block mt-0.5">
                                {reserva.observacao}
                              </span>
                            )}
                          </td>

                          <td className="py-4 px-4 align-top text-slate-600">
                            {obterNomeSolicitante(reserva)}
                          </td>

                          <td className="py-4 px-4 align-top text-slate-600 whitespace-nowrap">
                            {formatarDataBr(reserva.dataReserva)} •{' '}
                            {reserva.horario}
                          </td>

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                                reserva.situacao === 'CONFIRMADA'
                                  ? 'text-emerald-700'
                                  : reserva.situacao === 'PENDENTE'
                                    ? 'text-amber-700'
                                    : 'text-rose-600'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  reserva.situacao === 'CONFIRMADA'
                                    ? 'bg-emerald-600'
                                    : reserva.situacao === 'PENDENTE'
                                      ? 'bg-amber-600'
                                      : 'bg-rose-600'
                                }`}
                              />
                              {rotuloSituacao(reserva.situacao)}
                            </span>
                          </td>

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <div className="flex items-center gap-3 text-[11px] font-medium">
                              {reserva.situacao === 'PENDENTE' && (
                                <button
                                  type="button"
                                  disabled={estaProcessando}
                                  onClick={() => handleConfirmarReserva(reserva)}
                                  className="text-teal-primary hover:underline disabled:opacity-50 cursor-pointer"
                                >
                                  Confirmar
                                </button>
                              )}

                              {reserva.situacao !== 'CANCELADA' ? (
                                <button
                                  type="button"
                                  disabled={estaProcessando}
                                  onClick={() => handleCancelarReserva(reserva)}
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
          aria-labelledby="titulo-modal-novo-servico"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Associação Exemplo / Serviços
                </span>
                <h2
                  id="titulo-modal-novo-servico"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  Novo espaço ou serviço
                </h2>
              </div>

              <button
                type="button"
                disabled={salvandoServico}
                onClick={() => setModalAberto(false)}
                aria-label="Fechar modal"
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCriarServico} className="mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="nome-servico"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Nome
                </label>
                <input
                  id="nome-servico"
                  type="text"
                  maxLength={150}
                  value={nome}
                  onChange={(e) => {
                    setNome(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  placeholder="Ex.: Quadra de esportes"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="descricao-servico"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Descrição (opcional)
                </label>
                <input
                  id="descricao-servico"
                  type="text"
                  maxLength={500}
                  value={descricao}
                  onChange={(e) => {
                    setDescricao(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  placeholder="Ex.: Quadra poliesportiva coberta"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="local-servico"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Local (opcional)
                  </label>
                  <input
                    id="local-servico"
                    type="text"
                    maxLength={150}
                    value={local}
                    onChange={(e) => {
                      setLocal(e.target.value);
                      if (erroForm) setErroForm(null);
                    }}
                    placeholder="Ex.: Área externa"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="capacidade-servico"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Capacidade (opcional)
                  </label>
                  <input
                    id="capacidade-servico"
                    type="number"
                    min={1}
                    value={capacidade}
                    onChange={(e) => {
                      setCapacidade(e.target.value);
                      if (erroForm) setErroForm(null);
                    }}
                    placeholder="Ex.: 20"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-teal-dark cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={ativo}
                  onChange={(e) => setAtivo(e.target.checked)}
                  className="rounded border-slate-300 text-teal-primary focus:ring-teal-primary"
                />
                <span>Serviço ativo para reservas</span>
              </label>

              {erroForm && (
                <p className="text-[11px] font-medium text-rose-600">
                  {erroForm}
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={salvandoServico}
                  onClick={() => setModalAberto(false)}
                  className="px-3.5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvandoServico}
                  className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {salvandoServico ? 'Salvando...' : 'Cadastrar serviço'}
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