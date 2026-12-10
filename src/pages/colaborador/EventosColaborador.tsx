import { useMemo, useState } from 'react';
import { ErroApi, requisitar } from '../../api/cliente';
import { useCarregar } from '../../hooks/useCarregar';
import { formatarDataPtBr, formatarSituacao } from '../../utils/formatadores';
import { SecaoAssociado } from '../associado/components/card/SecaoAssociado';
import { ToastAssociado } from '../associado/components/estado/ToastAssociado';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import {
  ModalConfirmadosEvento,
  type AssociadoConfirmadoItem,
} from './components/modal/ModalConfirmadosEvento';
import {
  ModalFormEvento,
  type EventoApi,
  type SituacaoEventoApi,
} from './components/modal/ModalFormEvento';
import { buscarAssociadosConfirmados } from '../../utils/confirmadosEvento';

const ESTILO_EV: Record<SituacaoEventoApi, { texto: string; ponto: string }> = {
  ATIVO: { texto: 'text-emerald-700', ponto: 'bg-emerald-600' },
  ENCERRADO: { texto: 'text-slate-500', ponto: 'bg-slate-400' },
  CANCELADO: { texto: 'text-rose-600', ponto: 'bg-rose-600' },
};

function listarEventosColaborador(): Promise<EventoApi[]> {
  return requisitar<EventoApi[]>('/eventos');
}

export function EventosColaborador() {
  const {
    dados: carregados,
    erro: erroCarga,
    carregando,
    recarregar,
  } = useCarregar(listarEventosColaborador);

  const [alteracoes, setAlteracoes] = useState<Record<number, EventoApi>>({});
  const [criados, setCriados] = useState<EventoApi[]>([]);
  const [processandoId, setProcessandoId] = useState<number | null>(null);
  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<EventoApi | null>(null);
  const [detalhe, setDetalhe] = useState<EventoApi | null>(null);
  const [confirmados, setConfirmados] = useState<AssociadoConfirmadoItem[]>([]);
  const [carregandoConf, setCarregandoConf] = useState(false);
  const [erroConf, setErroConf] = useState<string | null>(null);
  const [popup, setPopup] = useState<string | null>(null);

  const listaEventos = useMemo(() => {
    const base = carregados ?? [];
    const ids = new Set(base.map((e) => e.id));
    return [...criados.filter((c) => !ids.has(c.id)), ...base].map(
      (ev) => alteracoes[ev.id] ?? ev,
    );
  }, [carregados, criados, alteracoes]);

  function mostrarPopup(msg: string) {
    setPopup(msg);
    window.setTimeout(() => setPopup((a) => (a === msg ? null : a)), 3200);
  }

  async function abrirConfirmados(ev: EventoApi) {
    setDetalhe(ev);
    setConfirmados([]);
    setErroConf(null);
    setCarregandoConf(true);
    try {
      setConfirmados(await buscarAssociadosConfirmados(ev));
    } catch (excecao) {
      setErroConf(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível carregar os associados confirmados.',
      );
    } finally {
      setCarregandoConf(false);
    }
  }

  function handleSalvo(ev: EventoApi, modo: 'criar' | 'editar') {
    if (modo === 'criar') setCriados((p) => [ev, ...p]);
    else setAlteracoes((p) => ({ ...p, [ev.id]: ev }));
    mostrarPopup(
      modo === 'criar'
        ? `Evento "${ev.titulo}" criado.`
        : `Evento "${ev.titulo}" atualizado.`,
    );
    setModalAberto(false);
    setEditando(null);
  }

  async function handleSituacao(ev: EventoApi, situacao: SituacaoEventoApi) {
    setProcessandoId(ev.id);
    try {
      const atual = await requisitar<EventoApi>(`/eventos/${ev.id}`, {
        metodo: 'PATCH',
        corpo: { situacao },
      });
      setAlteracoes((p) => ({ ...p, [atual.id]: atual }));
      mostrarPopup(
        `Situação de "${atual.titulo}" alterada para ${formatarSituacao(atual.situacao)}.`,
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

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return listaEventos.filter(
      (ev) =>
        !t ||
        ev.titulo.toLowerCase().includes(t) ||
        ev.local.toLowerCase().includes(t) ||
        (ev.descricao ?? '').toLowerCase().includes(t),
    );
  }, [listaEventos, busca]);

  return (
    <div className="space-y-5">
      <NavbarAssociado
        breadcrumb="Associação Exemplo / Eventos"
        titulo="Gestão de eventos"
        subtitulo="Crie eventos, controle capacidade e acompanhe associados confirmados."
        acao={
          <button
            type="button"
            onClick={() => {
              setEditando(null);
              setModalAberto(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold cursor-pointer"
          >
            + Novo evento
          </button>
        }
      />

      <input
        type="text"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Buscar evento por título, descrição ou local"
        aria-label="Buscar evento"
        className="w-full h-10 px-4 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
      />

      <SecaoAssociado>
        <h2 className="text-base font-bold text-teal-dark">Agenda de eventos</h2>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Clique em um evento para ver confirmados • {filtrados.length}{' '}
          {filtrados.length === 1 ? 'evento listado' : 'eventos listados'}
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
              onClick={recarregar}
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
              {filtrados.length === 0 ? (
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
                  {filtrados.map((ev) => {
                    const ocupada = processandoId === ev.id;
                    const est = ESTILO_EV[ev.situacao];
                    const inscritos =
                      typeof ev.totalInscritos === 'number'
                        ? ev.totalInscritos
                        : typeof ev.inscritos === 'number'
                          ? ev.inscritos
                          : undefined;
                    return (
                      <tr
                        key={ev.id}
                        onClick={() => void abrirConfirmados(ev)}
                        className="hover:bg-slate-50/80 cursor-pointer"
                      >
                        <td className="py-4 px-4 align-top">
                          <span className="font-semibold text-teal-dark block">
                            {ev.titulo}
                          </span>
                          {ev.descricao && (
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              {ev.descricao}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 align-top text-slate-600 whitespace-nowrap">
                          {formatarDataPtBr(ev.data)} • {ev.horario}
                        </td>
                        <td className="py-4 px-4 align-top text-slate-600">
                          {ev.local}
                        </td>
                        <td className="py-4 px-4 align-top text-teal-dark font-medium whitespace-nowrap">
                          {ev.capacidadeMaxima
                            ? inscritos !== undefined
                              ? `${inscritos} / ${ev.capacidadeMaxima} vagas`
                              : `Até ${ev.capacidadeMaxima} vagas`
                            : inscritos !== undefined
                              ? `${inscritos} confirmados`
                              : 'Sem limite'}
                        </td>
                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${est.texto}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${est.ponto}`}
                            />
                            {formatarSituacao(ev.situacao)}
                          </span>
                        </td>
                        <td
                          onClick={(e) => e.stopPropagation()}
                          className="py-4 px-4 align-top whitespace-nowrap cursor-default"
                        >
                          <div className="flex items-center gap-3 text-[11px] font-medium">
                            <button
                              type="button"
                              disabled={ocupada}
                              onClick={() => void abrirConfirmados(ev)}
                              className="text-teal-dark hover:underline disabled:opacity-50 cursor-pointer"
                            >
                              Confirmados
                            </button>
                            <button
                              type="button"
                              disabled={ocupada}
                              onClick={() => {
                                setEditando(ev);
                                setModalAberto(true);
                              }}
                              className="text-teal-primary hover:underline disabled:opacity-50 cursor-pointer"
                            >
                              Editar
                            </button>
                            {ev.situacao === 'ATIVO' && (
                              <button
                                type="button"
                                disabled={ocupada}
                                onClick={() =>
                                  void handleSituacao(ev, 'ENCERRADO')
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
      </SecaoAssociado>

      {detalhe && (
        <ModalConfirmadosEvento
          evento={detalhe}
          confirmados={confirmados}
          carregando={carregandoConf}
          erro={erroConf}
          onFechar={() => setDetalhe(null)}
        />
      )}
      {modalAberto && (
        <ModalFormEvento
          editandoEvento={editando}
          onFechar={() => {
            setModalAberto(false);
            setEditando(null);
          }}
          onSalvo={handleSalvo}
        />
      )}
      <ToastAssociado mensagem={popup} />
    </div>
  );
}