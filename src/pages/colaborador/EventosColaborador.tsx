import { useCallback, useEffect, useMemo, useState } from 'react';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';
import { ErroApi, requisitar } from '../../api/cliente';

type SituacaoEventoApi = 'ATIVO' | 'ENCERRADO' | 'CANCELADO';

interface AssociadoConfirmadoItem {
  id: string | number;
  nomeCompleto: string;
  email?: string;
  cpf?: string;
  confirmadoEm?: string;
}

interface EventoApi {
  id: number;
  titulo: string;
  descricao?: string | null;
  data: string;
  horario: string;
  local: string;
  capacidadeMaxima?: number | null;
  situacao: SituacaoEventoApi;
  totalInscritos?: number;
  inscritos?: number | Array<Record<string, unknown>>;
  confirmados?: Array<Record<string, unknown>>;
  presencas?: Array<Record<string, unknown>>;
}

function normalizarDataInput(dataIso: string): string {
  if (!dataIso) return '';
  return dataIso.slice(0, 10);
}

function formatarDataBr(dataIso: string): string {
  const limpa = normalizarDataInput(dataIso);
  if (/^\d{4}-\d{2}-\d{2}$/.test(limpa)) {
    const [ano, mes, dia] = limpa.split('-');
    return `${dia}/${mes}/${ano}`;
  }
  return dataIso;
}

function rotuloSituacao(situacao: SituacaoEventoApi): string {
  switch (situacao) {
    case 'ATIVO':
      return 'Ativo';
    case 'ENCERRADO':
      return 'Encerrado';
    case 'CANCELADO':
      return 'Cancelado';
  }
}

function normalizarListaAssociados(
  bruto: unknown,
  eventoId: number,
): AssociadoConfirmadoItem[] {
  const listaBruta = Array.isArray(bruto)
    ? bruto
    : typeof bruto === 'object' && bruto !== null
      ? ((bruto as Record<string, unknown>).confirmados ??
        (bruto as Record<string, unknown>).presencas ??
        (bruto as Record<string, unknown>).inscritos ??
        (bruto as Record<string, unknown>).associados ??
        (bruto as Record<string, unknown>).dados ??
        [])
      : [];

  if (!Array.isArray(listaBruta)) return [];

  return listaBruta.map((item, indice) => {
    if (typeof item !== 'object' || item === null) {
      return {
        id: `${eventoId}-${indice}`,
        nomeCompleto: `Associado #${indice + 1}`,
      };
    }

    const obj = item as Record<string, unknown>;
    const associadoObj =
      typeof obj.associado === 'object' && obj.associado !== null
        ? (obj.associado as Record<string, unknown>)
        : typeof obj.usuario === 'object' && obj.usuario !== null
          ? (obj.usuario as Record<string, unknown>)
          : obj;

    const id =
      (associadoObj.id as string | number | undefined) ??
      (obj.associadoId as string | number | undefined) ??
      (obj.id as string | number | undefined) ??
      `${eventoId}-${indice}`;

    const nomeCompleto =
      (associadoObj.nomeCompleto as string | undefined) ??
      (associadoObj.nome as string | undefined) ??
      (obj.nomeCompleto as string | undefined) ??
      (obj.nome as string | undefined) ??
      `Associado #${id}`;

    const email =
      (associadoObj.email as string | undefined) ??
      (obj.email as string | undefined);

    const cpf =
      (associadoObj.cpf as string | undefined) ??
      (obj.cpf as string | undefined);

    const confirmadoEm =
      (obj.confirmadoEm as string | undefined) ??
      (obj.criadoEm as string | undefined) ??
      (obj.createdAt as string | undefined);

    return { id, nomeCompleto, email, cpf, confirmadoEm };
  });
}

async function buscarAssociadosConfirmados(
  evento: EventoApi,
): Promise<AssociadoConfirmadoItem[]> {
  const rotas: string[] = [
    `/eventos/${evento.id}/presencas`,
    `/eventos/${evento.id}/confirmados`,
    `/eventos/${evento.id}/inscritos`,
    `/eventos/${evento.id}/participantes`,
  ];

  for (const caminho of rotas) {
    try {
      const resposta = await requisitar<unknown>(caminho);
      return normalizarListaAssociados(resposta, evento.id);
    } catch (excecao) {
      if (
        excecao instanceof ErroApi &&
        (excecao.status === 404 || excecao.status === 405)
      ) {
        continue;
      }
      throw excecao;
    }
  }

  const embutidos =
    evento.confirmados ??
    evento.presencas ??
    (Array.isArray(evento.inscritos) ? evento.inscritos : undefined);

  if (embutidos) {
    return normalizarListaAssociados(embutidos, evento.id);
  }

  return [];
}

export function EventosColaborador() {
  const [eventos, setEventos] = useState<EventoApi[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);

  const [eventoDetalhe, setEventoDetalhe] = useState<EventoApi | null>(null);
  const [confirmadosEvento, setConfirmadosEvento] = useState<
    AssociadoConfirmadoItem[]
  >([]);
  const [carregandoConfirmados, setCarregandoConfirmados] = useState(false);
  const [erroConfirmados, setErroConfirmados] = useState<string | null>(null);
  const [buscaConfirmado, setBuscaConfirmado] = useState('');

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [data, setData] = useState('');
  const [horario, setHorario] = useState('19:30');
  const [local, setLocal] = useState('');
  const [capacidadeMaxima, setCapacidadeMaxima] = useState('80');
  const [situacaoForm, setSituacaoForm] = useState<SituacaoEventoApi>('ATIVO');
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  const recarregarEventos = useCallback(async () => {
    setCarregando(true);
    setErroCarga(null);
    try {
      const lista = await requisitar<EventoApi[]>('/eventos');
      setEventos(lista);
    } catch (excecao) {
      setErroCarga(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível carregar os eventos.',
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    let ativo = true;

    async function buscarInicial() {
      try {
        const lista = await requisitar<EventoApi[]>('/eventos');
        if (!ativo) return;
        setEventos(lista);
        setErroCarga(null);
      } catch (excecao) {
        if (!ativo) return;
        setErroCarga(
          excecao instanceof ErroApi
            ? excecao.mensagens.join(' ')
            : 'Não foi possível carregar os eventos.',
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

  async function handleAbrirConfirmados(evento: EventoApi) {
    setEventoDetalhe(evento);
    setConfirmadosEvento([]);
    setBuscaConfirmado('');
    setErroConfirmados(null);
    setCarregandoConfirmados(true);

    try {
      const lista = await buscarAssociadosConfirmados(evento);
      setConfirmadosEvento(lista);
    } catch (excecao) {
      setErroConfirmados(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível carregar os associados confirmados.',
      );
    } finally {
      setCarregandoConfirmados(false);
    }
  }

  function abrirModalNovo() {
    setEditandoId(null);
    setTitulo('');
    setDescricao('');
    setData('');
    setHorario('19:30');
    setLocal('');
    setCapacidadeMaxima('80');
    setSituacaoForm('ATIVO');
    setErroForm(null);
    setModalAberto(true);
  }

  function abrirModalEditar(evento: EventoApi) {
    setEditandoId(evento.id);
    setTitulo(evento.titulo);
    setDescricao(evento.descricao ?? '');
    setData(normalizarDataInput(evento.data));
    setHorario(evento.horario);
    setLocal(evento.local);
    setCapacidadeMaxima(
      evento.capacidadeMaxima ? String(evento.capacidadeMaxima) : '',
    );
    setSituacaoForm(evento.situacao);
    setErroForm(null);
    setModalAberto(true);
  }

  async function handleSalvarEvento(e: React.FormEvent) {
    e.preventDefault();

    const tituloLimpo = titulo.trim();
    const localLimpo = local.trim();
    const horarioLimpo = horario.trim();

    if (!tituloLimpo || !data || !localLimpo) {
      setErroForm('Preencha título, data e local do evento.');
      return;
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(horarioLimpo)) {
      setErroForm('Informe o horário no formato HH:mm (ex.: 19:30).');
      return;
    }

    const capacidadeNum = capacidadeMaxima.trim()
      ? Number(capacidadeMaxima.trim())
      : undefined;

    if (
      capacidadeNum !== undefined &&
      (!Number.isInteger(capacidadeNum) || capacidadeNum < 1)
    ) {
      setErroForm('A capacidade máxima deve ser um número inteiro maior que 0.');
      return;
    }

    setSalvando(true);
    setErroForm(null);

    try {
      if (editandoId !== null) {
        const atualizado = await requisitar<EventoApi>(`/eventos/${editandoId}`, {
          metodo: 'PATCH',
          corpo: {
            titulo: tituloLimpo,
            descricao: descricao.trim() || undefined,
            data,
            horario: horarioLimpo,
            local: localLimpo,
            capacidadeMaxima: capacidadeNum,
            situacao: situacaoForm,
          },
        });
        setEventos((anterior) =>
          anterior.map((ev) => (ev.id === editandoId ? atualizado : ev)),
        );
        setModalAberto(false);
        mostrarPopup(`Evento "${atualizado.titulo}" atualizado.`);
      } else {
        const criado = await requisitar<EventoApi>('/eventos', {
          metodo: 'POST',
          corpo: {
            titulo: tituloLimpo,
            descricao: descricao.trim() || undefined,
            data,
            horario: horarioLimpo,
            local: localLimpo,
            capacidadeMaxima: capacidadeNum,
          },
        });
        setEventos((anterior) => [criado, ...anterior]);
        setModalAberto(false);
        mostrarPopup(`Evento "${criado.titulo}" criado.`);
      }
    } catch (excecao) {
      setErroForm(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível salvar o evento.',
      );
    } finally {
      setSalvando(false);
    }
  }

  async function handleAlterarSituacao(
    evento: EventoApi,
    novaSituacao: SituacaoEventoApi,
  ) {
    setProcessandoId(evento.id);
    try {
      const atualizado = await requisitar<EventoApi>(`/eventos/${evento.id}`, {
        metodo: 'PATCH',
        corpo: { situacao: novaSituacao },
      });
      setEventos((anterior) =>
        anterior.map((ev) => (ev.id === evento.id ? atualizado : ev)),
      );
      mostrarPopup(
        `Situação de "${atualizado.titulo}" alterada para ${rotuloSituacao(atualizado.situacao)}.`,
      );
    } catch (excecao) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível atualizar a situação do evento.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  const eventosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return eventos.filter(
      (ev) =>
        !termo ||
        ev.titulo.toLowerCase().includes(termo) ||
        ev.local.toLowerCase().includes(termo) ||
        (ev.descricao ?? '').toLowerCase().includes(termo),
    );
  }, [eventos, busca]);

  const confirmadosFiltrados = useMemo(() => {
    const termo = buscaConfirmado.trim().toLowerCase();
    if (!termo) return confirmadosEvento;
    return confirmadosEvento.filter(
      (a) =>
        a.nomeCompleto.toLowerCase().includes(termo) ||
        (a.email ?? '').toLowerCase().includes(termo) ||
        (a.cpf ?? '').toLowerCase().includes(termo),
    );
  }, [confirmadosEvento, buscaConfirmado]);

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div className="space-y-5">
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Eventos"
          titulo="Gestão de eventos"
          subtitulo="Crie eventos, controle capacidade e acompanhe associados confirmados."
          acao={
            <button
              type="button"
              onClick={abrirModalNovo}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>+ Novo evento</span>
            </button>
          }
        />

        <section>
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar evento por título, descrição ou local"
            aria-label="Buscar evento"
            className="w-full h-10 px-4 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
          />
        </section>

        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-teal-dark">
            Agenda de eventos
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Clique em um evento para ver os associados confirmados •{' '}
            {eventosFiltrados.length}{' '}
            {eventosFiltrados.length === 1
              ? 'evento listado'
              : 'eventos listados'}
          </p>

          {carregando && (
            <p className="py-10 text-center text-xs text-slate-400">
              Carregando eventos...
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
                onClick={recarregarEventos}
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
                    <th className="py-3 px-4 rounded-l-md">Evento</th>
                    <th className="py-3 px-4">Data e horário</th>
                    <th className="py-3 px-4">Local</th>
                    <th className="py-3 px-4">Capacidade</th>
                    <th className="py-3 px-4">Situação</th>
                    <th className="py-3 px-4 rounded-r-md">Ação</th>
                  </tr>
                </thead>

                {eventosFiltrados.length === 0 ? (
                  <tbody>
                    <tr>
                      <td
                        colSpan={6}
                        className="py-10 text-center text-xs text-slate-400"
                      >
                        Nenhum evento encontrado.
                      </td>
                    </tr>
                  </tbody>
                ) : (
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {eventosFiltrados.map((evento) => {
                      const estaProcessando = processandoId === evento.id;
                      const inscritos =
                        typeof evento.totalInscritos === 'number'
                          ? evento.totalInscritos
                          : typeof evento.inscritos === 'number'
                            ? evento.inscritos
                            : undefined;

                      return (
                        <tr
                          key={evento.id}
                          onClick={() => void handleAbrirConfirmados(evento)}
                          className="hover:bg-slate-50/80 cursor-pointer"
                        >
                          <td className="py-4 px-4 align-top">
                            <span className="font-semibold text-teal-dark block">
                              {evento.titulo}
                            </span>
                            {evento.descricao && (
                              <span className="text-[11px] text-slate-400 block mt-0.5">
                                {evento.descricao}
                              </span>
                            )}
                          </td>

                          <td className="py-4 px-4 align-top text-slate-600 whitespace-nowrap">
                            {formatarDataBr(evento.data)} • {evento.horario}
                          </td>

                          <td className="py-4 px-4 align-top text-slate-600">
                            {evento.local}
                          </td>

                          <td className="py-4 px-4 align-top text-teal-dark font-medium whitespace-nowrap">
                            {evento.capacidadeMaxima
                              ? inscritos !== undefined
                                ? `${inscritos} / ${evento.capacidadeMaxima} vagas`
                                : `Até ${evento.capacidadeMaxima} vagas`
                              : inscritos !== undefined
                                ? `${inscritos} confirmados`
                                : 'Sem limite'}
                          </td>

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                                evento.situacao === 'ATIVO'
                                  ? 'text-emerald-700'
                                  : evento.situacao === 'ENCERRADO'
                                    ? 'text-slate-500'
                                    : 'text-rose-600'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  evento.situacao === 'ATIVO'
                                    ? 'bg-emerald-600'
                                    : evento.situacao === 'ENCERRADO'
                                      ? 'bg-slate-400'
                                      : 'bg-rose-600'
                                }`}
                              />
                              {rotuloSituacao(evento.situacao)}
                            </span>
                          </td>

                          <td
                            onClick={(e) => e.stopPropagation()}
                            className="py-4 px-4 align-top whitespace-nowrap cursor-default"
                          >
                            <div className="flex items-center gap-3 text-[11px] font-medium">
                              <button
                                type="button"
                                disabled={estaProcessando}
                                onClick={() =>
                                  void handleAbrirConfirmados(evento)
                                }
                                className="text-teal-dark hover:underline disabled:opacity-50 cursor-pointer"
                              >
                                Confirmados
                              </button>

                              <button
                                type="button"
                                disabled={estaProcessando}
                                onClick={() => abrirModalEditar(evento)}
                                className="text-teal-primary hover:underline disabled:opacity-50 cursor-pointer"
                              >
                                Editar
                              </button>

                              {evento.situacao === 'ATIVO' && (
                                <button
                                  type="button"
                                  disabled={estaProcessando}
                                  onClick={() =>
                                    void handleAlterarSituacao(
                                      evento,
                                      'ENCERRADO',
                                    )
                                  }
                                  className="text-slate-500 hover:underline disabled:opacity-50 cursor-pointer"
                                >
                                  Encerrar
                                </button>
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

      {eventoDetalhe && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-confirmados"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Associados confirmados • {formatarDataBr(eventoDetalhe.data)}{' '}
                  às {eventoDetalhe.horario}
                </span>
                <h2
                  id="titulo-modal-confirmados"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  {eventoDetalhe.titulo}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {eventoDetalhe.local}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEventoDetalhe(null)}
                aria-label="Fechar lista de confirmados"
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="mt-4">
              <input
                type="text"
                value={buscaConfirmado}
                onChange={(e) => setBuscaConfirmado(e.target.value)}
                placeholder="Filtrar associado por nome, e-mail ou CPF..."
                className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
              />
            </div>

            <div className="mt-4 overflow-y-auto flex-1 divide-y divide-slate-100 border border-slate-100 rounded-md px-3">
              {carregandoConfirmados && (
                <p className="py-8 text-center text-xs text-slate-400">
                  Carregando associados confirmados...
                </p>
              )}

              {!carregandoConfirmados && erroConfirmados && (
                <p className="py-8 text-center text-xs text-rose-600">
                  {erroConfirmados}
                </p>
              )}

              {!carregandoConfirmados &&
                !erroConfirmados &&
                confirmadosFiltrados.length === 0 && (
                  <p className="py-8 text-center text-xs text-slate-400">
                    Nenhum associado confirmou presença neste evento.
                  </p>
                )}

              {!carregandoConfirmados &&
                !erroConfirmados &&
                confirmadosFiltrados.map((assoc) => (
                  <div
                    key={assoc.id}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-teal-dark truncate">
                        {assoc.nomeCompleto}
                      </p>
                      {(assoc.email || assoc.cpf) && (
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {[assoc.email, assoc.cpf].filter(Boolean).join(' • ')}
                        </p>
                      )}
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5 shrink-0">
                      Confirmado
                    </span>
                  </div>
                ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Total confirmados:{' '}
                <strong className="text-teal-dark">
                  {confirmadosEvento.length}
                </strong>
                {eventoDetalhe.capacidadeMaxima
                  ? ` / ${eventoDetalhe.capacidadeMaxima}`
                  : ''}
              </span>

              <button
                type="button"
                onClick={() => setEventoDetalhe(null)}
                className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {modalAberto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-evento"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Associação Exemplo / Eventos
                </span>
                <h2
                  id="titulo-modal-evento"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  {editandoId !== null ? 'Editar evento' : 'Novo evento'}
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

            <form onSubmit={handleSalvarEvento} className="mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="titulo-evento"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Título do evento
                </label>
                <input
                  id="titulo-evento"
                  type="text"
                  value={titulo}
                  onChange={(e) => {
                    setTitulo(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  placeholder="Ex.: Assembleia geral"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="descricao-evento"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Descrição (opcional)
                </label>
                <input
                  id="descricao-evento"
                  type="text"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Ex.: Prestação de contas da diretoria"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="data-evento"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Data
                  </label>
                  <input
                    id="data-evento"
                    type="date"
                    value={data}
                    onChange={(e) => {
                      setData(e.target.value);
                      if (erroForm) setErroForm(null);
                    }}
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="horario-evento"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Horário
                  </label>
                  <input
                    id="horario-evento"
                    type="text"
                    value={horario}
                    onChange={(e) => {
                      setHorario(e.target.value);
                      if (erroForm) setErroForm(null);
                    }}
                    placeholder="19:30"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="local-evento"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Local
                  </label>
                  <input
                    id="local-evento"
                    type="text"
                    value={local}
                    onChange={(e) => {
                      setLocal(e.target.value);
                      if (erroForm) setErroForm(null);
                    }}
                    placeholder="Ex.: Salão principal da sede"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="capacidade-evento"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Capacidade máxima
                  </label>
                  <input
                    id="capacidade-evento"
                    type="number"
                    min={1}
                    value={capacidadeMaxima}
                    onChange={(e) => setCapacidadeMaxima(e.target.value)}
                    placeholder="Opcional"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>
              </div>

              {editandoId !== null && (
                <div>
                  <label
                    htmlFor="situacao-evento"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Situação
                  </label>
                  <select
                    id="situacao-evento"
                    value={situacaoForm}
                    onChange={(e) =>
                      setSituacaoForm(e.target.value as SituacaoEventoApi)
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark focus:outline-none focus:border-teal-primary cursor-pointer"
                  >
                    <option value="ATIVO">Ativo</option>
                    <option value="ENCERRADO">Encerrado</option>
                    <option value="CANCELADO">Cancelado</option>
                  </select>
                </div>
              )}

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
                  {salvando
                    ? 'Salvando...'
                    : editandoId !== null
                      ? 'Salvar alterações'
                      : 'Criar evento'}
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