import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ErroApi, requisitar } from '../../api/cliente';
import { useCarregar } from '../../hooks/useCarregar';
import {
  formatarDataPtBr,
  formatarSituacao,
  mascararCpf,
} from '../../utils/formatadores';
import { SecaoAssociado } from '../associado/components/card/SecaoAssociado';
import { ToastAssociado } from '../associado/components/estado/ToastAssociado';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import {
  ModalFormAssociado,
  type AssociadoApi,
  type SituacaoApi,
} from './components/modal/ModalFormAssociado';

type FiltroStatus = 'Todos' | SituacaoApi;

const ESTILO_STATUS: Record<
  SituacaoApi,
  { texto: string; ponto: string }
> = {
  ATIVO: { texto: 'text-emerald-700', ponto: 'bg-emerald-600' },
  PENDENTE: { texto: 'text-amber-700', ponto: 'bg-amber-600' },
  EM_ANALISE: { texto: 'text-amber-700', ponto: 'bg-amber-600' },
  INATIVO: { texto: 'text-rose-600', ponto: 'bg-rose-600' },
};

function listarAssociados(): Promise<AssociadoApi[]> {
  return requisitar<AssociadoApi[]>('/associados');
}

export function AssociadosColaborador() {
  const state = (useLocation().state as { abrirModalNovo?: boolean } | null) ?? null;
  const { dados: carregados, erro: erroCarga, carregando, recarregar } =
    useCarregar(listarAssociados);

  const [alteracoes, setAlteracoes] = useState<Record<number, AssociadoApi>>({});
  const [criadosLocais, setCriadosLocais] = useState<AssociadoApi[]>([]);
  const [processandoId, setProcessandoId] = useState<number | null>(null);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('Todos');
  const [modalAberto, setModalAberto] = useState(
    Boolean(state?.abrirModalNovo),
  );
  const [editandoItem, setEditandoItem] = useState<AssociadoApi | null>(null);
  const [popup, setPopup] = useState<string | null>(null);

  const listaAssociados = useMemo(() => {
    const base = carregados ?? [];
    const idsBase = new Set(base.map((i) => i.id));
    const extras = criadosLocais.filter((c) => !idsBase.has(c.id));
    return [...extras, ...base].map((item) => alteracoes[item.id] ?? item);
  }, [carregados, criadosLocais, alteracoes]);

  function mostrarPopup(msg: string) {
    setPopup(msg);
    window.setTimeout(
      () => setPopup((atual) => (atual === msg ? null : atual)),
      3200,
    );
  }

  function handleSalvo(salvo: AssociadoApi, modo: 'criar' | 'editar') {
    if (modo === 'criar') {
      setCriadosLocais((prev) => [salvo, ...prev]);
      mostrarPopup(`Associado ${salvo.nomeCompleto} cadastrado.`);
    } else {
      setAlteracoes((prev) => ({ ...prev, [salvo.id]: salvo }));
      mostrarPopup(`Dados de ${salvo.nomeCompleto} atualizados.`);
    }
    setModalAberto(false);
    setEditandoItem(null);
  }

  async function handleAlternarStatus(item: AssociadoApi) {
    const rota =
      item.situacao !== 'ATIVO'
        ? `/associados/${item.id}/ativar`
        : `/associados/${item.id}/desativar`;

    setProcessandoId(item.id);
    try {
      const atualizado = await requisitar<AssociadoApi>(rota, {
        metodo: 'PATCH',
      });
      setAlteracoes((prev) => ({ ...prev, [atualizado.id]: atualizado }));
      mostrarPopup(
        `${atualizado.nomeCompleto} agora está ${formatarSituacao(atualizado.situacao).toLowerCase()}.`,
      );
    } catch (excecao) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível alterar a situação do associado.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const cpfBusca = busca.replace(/\D/g, '');

    return listaAssociados.filter((item) => {
      const bateStatus =
        filtroStatus === 'Todos' || item.situacao === filtroStatus;
      const bateBusca =
        !termo ||
        item.nomeCompleto.toLowerCase().includes(termo) ||
        item.email.toLowerCase().includes(termo) ||
        (cpfBusca.length > 0 && item.cpf.includes(cpfBusca));
      return bateStatus && bateBusca;
    });
  }, [listaAssociados, busca, filtroStatus]);

  return (
    <div className="space-y-5">
      <NavbarAssociado
        breadcrumb="Associação Exemplo / Associados"
        titulo="Associados"
        subtitulo="Cadastre, localize e acompanhe todos os vínculos da associação."
        acao={
          <button
            type="button"
            onClick={() => {
              setEditandoItem(null);
              setModalAberto(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>+ Novo associado</span>
          </button>
        }
      />

      <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome, e-mail ou CPF"
          aria-label="Buscar por nome, e-mail ou CPF"
          className="flex-1 h-10 px-3.5 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
        />

        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value as FiltroStatus)}
          aria-label="Filtrar por situação"
          className="h-10 px-3.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-teal-dark focus:outline-none focus:border-teal-primary sm:w-36 cursor-pointer"
        >
          <option value="Todos">Todos</option>
          <option value="ATIVO">Ativo</option>
          <option value="EM_ANALISE">Em análise</option>
          <option value="PENDENTE">Pendente</option>
          <option value="INATIVO">Inativo</option>
        </select>
      </section>

      <SecaoAssociado>
        <h2 className="text-base font-bold text-teal-dark">
          Diretório de associados
        </h2>
        <p className="text-[11px] text-slate-400 mt-0.5">
          {filtrados.length}{' '}
          {filtrados.length === 1
            ? 'registro encontrado'
            : 'registros encontrados'}
        </p>

        {carregando && (
          <p className="py-10 text-center text-xs text-slate-400">
            Carregando associados...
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
                  <th className="py-3 px-4 rounded-l-md">Associado</th>
                  <th className="py-3 px-4">Contato</th>
                  <th className="py-3 px-4">Localidade</th>
                  <th className="py-3 px-4">Cadastro</th>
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
                      Nenhum associado encontrado com os filtros atuais.
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filtrados.map((item) => {
                    const estaProcessando = processandoId === item.id;
                    const estaAtivo = item.situacao === 'ATIVO';
                    const estilo = ESTILO_STATUS[item.situacao];

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="py-4 px-4 align-top">
                          <span className="font-semibold text-teal-dark block">
                            {item.nomeCompleto}
                          </span>
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            {mascararCpf(item.cpf)}
                          </span>
                        </td>

                        <td className="py-4 px-4 align-top">
                          <span className="text-slate-600 block">
                            {item.email}
                          </span>
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            {item.telefone || 'Sem telefone'}
                          </span>
                        </td>

                        <td className="py-4 px-4 align-top text-slate-600 whitespace-nowrap">
                          {item.cidade}/{item.estado}
                        </td>

                        <td className="py-4 px-4 align-top text-slate-500 whitespace-nowrap">
                          {formatarDataPtBr(item.createdAt)}
                        </td>

                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${estilo.texto}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${estilo.ponto}`}
                            />
                            {formatarSituacao(item.situacao)}
                          </span>
                        </td>

                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          <div className="flex items-center gap-3 text-[11px] font-medium">
                            <button
                              type="button"
                              disabled={estaProcessando}
                              onClick={() => {
                                setEditandoItem(item);
                                setModalAberto(true);
                              }}
                              className="text-teal-primary hover:underline disabled:opacity-50 cursor-pointer"
                            >
                              Editar
                            </button>

                            <button
                              type="button"
                              disabled={estaProcessando}
                              onClick={() => handleAlternarStatus(item)}
                              className={
                                estaAtivo
                                  ? 'text-rose-600 hover:underline disabled:opacity-50 cursor-pointer'
                                  : 'text-teal-primary hover:underline disabled:opacity-50 cursor-pointer'
                              }
                            >
                              {estaAtivo ? 'Inativar' : 'Ativar'}
                            </button>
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

      {modalAberto && (
        <ModalFormAssociado
          editandoItem={editandoItem}
          onFechar={() => {
            setModalAberto(false);
            setEditandoItem(null);
          }}
          onSalvo={handleSalvo}
        />
      )}

      <ToastAssociado mensagem={popup} />
    </div>
  );
}