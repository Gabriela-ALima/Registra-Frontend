import { useCallback, useEffect, useMemo, useState } from 'react';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';
import { ErroApi, requisitar } from '../../api/cliente';

type StatusEvento = 'Aberto' | 'Encerrado' | 'Cancelado';

interface EventoColaboradorItem {
  id: string | number;
  titulo: string;
  categoria: string;
  data: string;
  horario: string;
  local: string;
  inscritos: number;
  vagasTotais: number;
  status: StatusEvento;
}

export function EventosColaborador() {
  const [eventos, setEventos] = useState<EventoColaboradorItem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [processandoId, setProcessandoId] = useState<string | number | null>(
    null,
  );

  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | number | null>(null);

  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('Institucional');
  const [data, setData] = useState('');
  const [horario, setHorario] = useState('');
  const [local, setLocal] = useState('');
  const [vagasTotais, setVagasTotais] = useState('50');
  const [statusForm, setStatusForm] = useState<StatusEvento>('Aberto');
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
      const lista = await requisitar<EventoColaboradorItem[]>('/eventos');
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
        const lista = await requisitar<EventoColaboradorItem[]>('/eventos');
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

  function abrirModalNovo() {
    setEditandoId(null);
    setTitulo('');
    setCategoria('Institucional');
    setData('');
    setHorario('');
    setLocal('');
    setVagasTotais('50');
    setStatusForm('Aberto');
    setErroForm(null);
    setModalAberto(true);
  }

  function abrirModalEditar(evento: EventoColaboradorItem) {
    setEditandoId(evento.id);
    setTitulo(evento.titulo);
    setCategoria(evento.categoria);
    setData(evento.data);
    setHorario(evento.horario);
    setLocal(evento.local);
    setVagasTotais(String(evento.vagasTotais));
    setStatusForm(evento.status);
    setErroForm(null);
    setModalAberto(true);
  }

  async function handleSalvarEvento(e: React.FormEvent) {
    e.preventDefault();

    if (!titulo.trim() || !data.trim() || !local.trim()) {
      setErroForm('Preencha título, data e local do evento.');
      return;
    }

    const totalVagasNumero = Math.max(1, Number(vagasTotais) || 30);
    const payload = {
      titulo: titulo.trim(),
      categoria,
      data: data.trim(),
      horario: horario.trim() || '19:00',
      local: local.trim(),
      vagasTotais: totalVagasNumero,
      status: statusForm,
    };

    setSalvando(true);
    setErroForm(null);

    try {
      if (editandoId !== null) {
        const atualizado = await requisitar<EventoColaboradorItem>(
          `/eventos/${editandoId}`,
          {
            metodo: 'PATCH',
            corpo: payload,
          },
        );
        setEventos((anterior) =>
          anterior.map((ev) => (ev.id === editandoId ? atualizado : ev)),
        );
        setModalAberto(false);
        mostrarPopup(`Evento "${atualizado.titulo}" atualizado.`);
      } else {
        const criado = await requisitar<EventoColaboradorItem>('/eventos', {
          metodo: 'POST',
          corpo: payload,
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

  async function handleAlterarStatus(
    evento: EventoColaboradorItem,
    novoStatus: StatusEvento,
  ) {
    setProcessandoId(evento.id);
    try {
      const atualizado = await requisitar<EventoColaboradorItem>(
        `/eventos/${evento.id}`,
        {
          metodo: 'PATCH',
          corpo: { status: novoStatus },
        },
      );
      setEventos((anterior) =>
        anterior.map((ev) => (ev.id === evento.id ? atualizado : ev)),
      );
      mostrarPopup(
        `Status de "${atualizado.titulo}" alterado para ${atualizado.status}.`,
      );
    } catch (excecao) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível atualizar o status do evento.',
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
        ev.categoria.toLowerCase().includes(termo),
    );
  }, [eventos, busca]);

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div className="space-y-5">
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Eventos"
          titulo="Gestão de eventos"
          subtitulo="Crie eventos, controle vagas disponíveis e acompanhe as inscrições dos associados."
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
            placeholder="Buscar evento por título, categoria ou local"
            aria-label="Buscar evento"
            className="w-full h-10 px-4 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
          />
        </section>

        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-teal-dark">
            Agenda de eventos
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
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
                    <th className="py-3 px-4">Inscritos</th>
                    <th className="py-3 px-4">Status</th>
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

                      return (
                        <tr key={evento.id} className="hover:bg-slate-50/50">
                          <td className="py-4 px-4 align-top">
                            <span className="font-semibold text-teal-dark block">
                              {evento.titulo}
                            </span>
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              {evento.categoria}
                            </span>
                          </td>

                          <td className="py-4 px-4 align-top text-slate-600 whitespace-nowrap">
                            {evento.data} • {evento.horario}
                          </td>

                          <td className="py-4 px-4 align-top text-slate-600">
                            {evento.local}
                          </td>

                          <td className="py-4 px-4 align-top text-teal-dark font-medium whitespace-nowrap">
                            {evento.inscritos} / {evento.vagasTotais} vagas
                          </td>

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                                evento.status === 'Aberto'
                                  ? 'text-emerald-700'
                                  : evento.status === 'Encerrado'
                                    ? 'text-slate-500'
                                    : 'text-rose-600'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  evento.status === 'Aberto'
                                    ? 'bg-emerald-600'
                                    : evento.status === 'Encerrado'
                                      ? 'bg-slate-400'
                                      : 'bg-rose-600'
                                }`}
                              />
                              {evento.status}
                            </span>
                          </td>

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <div className="flex items-center gap-3 text-[11px] font-medium">
                              <button
                                type="button"
                                disabled={estaProcessando}
                                onClick={() => abrirModalEditar(evento)}
                                className="text-teal-primary hover:underline disabled:opacity-50 cursor-pointer"
                              >
                                Editar
                              </button>

                              {evento.status === 'Aberto' && (
                                <button
                                  type="button"
                                  disabled={estaProcessando}
                                  onClick={() =>
                                    handleAlterarStatus(evento, 'Encerrado')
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
                  placeholder="Ex.: Encontro Anual de Associados"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="categoria-evento"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Categoria
                  </label>
                  <select
                    id="categoria-evento"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark focus:outline-none focus:border-teal-primary cursor-pointer"
                  >
                    <option value="Institucional">Institucional</option>
                    <option value="Esporte">Esporte</option>
                    <option value="Capacitação">Capacitação</option>
                    <option value="Social">Social</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="vagas-evento"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Total de vagas
                  </label>
                  <input
                    id="vagas-evento"
                    type="number"
                    min={1}
                    value={vagasTotais}
                    onChange={(e) => setVagasTotais(e.target.value)}
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>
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
                    htmlFor="horario-evento"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Horário
                  </label>
                  <input
                    id="horario-evento"
                    type="text"
                    value={horario}
                    onChange={(e) => setHorario(e.target.value)}
                    placeholder="19:00"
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
                    placeholder="Ex.: Auditório Principal"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="status-evento"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Status
                  </label>
                  <select
                    id="status-evento"
                    value={statusForm}
                    onChange={(e) =>
                      setStatusForm(e.target.value as StatusEvento)
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark focus:outline-none focus:border-teal-primary cursor-pointer"
                  >
                    <option value="Aberto">Aberto</option>
                    <option value="Encerrado">Encerrado</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                </div>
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