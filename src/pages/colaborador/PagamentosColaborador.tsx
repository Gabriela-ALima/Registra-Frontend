import { useCallback, useMemo, useState } from 'react';
import { ErroApi, requisitar } from '../../api/cliente';
import { useCarregar } from '../../hooks/useCarregar';
import {
  formatarDataPtBr,
  formatarMesReferencia,
  formatarMoedaBrl,
  parseValorReais,
} from '../../utils/formatadores';
import { CardResumoAssociado } from '../associado/components/card/CardResumoAssociado';
import { SecaoAssociado } from '../associado/components/card/SecaoAssociado';
import { ToastAssociado } from '../associado/components/estado/ToastAssociado';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import {
  ModalNovaMensalidade,
  type AssociadoResumoMensalidade,
  type MensalidadeApi,
  type SituacaoMensalidade,
} from './components/modal/ModalNovaMensalidade';
import { baixarBoletoPdfColaborador } from '../../utils/boletoPdf';

type FiltroMensalidade = 'Todos' | SituacaoMensalidade;

interface DadosFinanceirosColaborador {
  mensalidades: MensalidadeApi[];
  associados: AssociadoResumoMensalidade[];
}

const ESTILO_PADRAO = {
  rotulo: 'Pendente',
  texto: 'text-amber-700',
  ponto: 'bg-amber-600',
};

const ESTILO_SITUACAO: Record<
  SituacaoMensalidade,
  { rotulo: string; texto: string; ponto: string }
> = {
  PAGO: {
    rotulo: 'Pago',
    texto: 'text-emerald-700',
    ponto: 'bg-emerald-600',
  },
  PENDENTE: ESTILO_PADRAO,
  ATRASADO: {
    rotulo: 'Atrasado',
    texto: 'text-rose-600',
    ponto: 'bg-rose-600',
  },
};

function normalizarSituacao(situacao?: string): SituacaoMensalidade {
  const limpa = (situacao ?? '').trim().toUpperCase();
  if (limpa === 'PAGO' || limpa === 'PAGA') return 'PAGO';
  if (limpa === 'ATRASADO' || limpa === 'ATRASADA' || limpa === 'VENCIDO') {
    return 'ATRASADO';
  }
  return 'PENDENTE';
}

function obterNomeAssociado(
  item: MensalidadeApi,
  associados: AssociadoResumoMensalidade[],
): string {
  if (item.associado?.nomeCompleto) return item.associado.nomeCompleto;
  if (item.associadoId) {
    return (
      associados.find((a) => a.id === item.associadoId)?.nomeCompleto ??
      `Associado #${item.associadoId}`
    );
  }
  return 'Associado';
}

export function PagamentosColaborador() {
  const carregarDados = useCallback(
    async (): Promise<DadosFinanceirosColaborador> => {
      const [mensalidades, associados] = await Promise.all([
        requisitar<MensalidadeApi[]>('/mensalidades'),
        requisitar<AssociadoResumoMensalidade[]>('/associados').catch(
          () => [] as AssociadoResumoMensalidade[],
        ),
      ]);
      return { mensalidades, associados };
    },
    [],
  );

  const {
    dados,
    erro: erroCarga,
    carregando,
    recarregar,
  } = useCarregar(carregarDados);

  const [alteracoes, setAlteracoes] = useState<
    Record<number, MensalidadeApi>
  >({});
  const [criadasLocais, setCriadasLocais] = useState<MensalidadeApi[]>([]);
  const [processandoId, setProcessandoId] = useState<number | null>(null);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<FiltroMensalidade>('Todos');
  const [modalAberto, setModalAberto] = useState(false);
  const [popup, setPopup] = useState<string | null>(null);

  const associados = dados?.associados ?? [];

  const mensalidades = useMemo(() => {
    const base = dados?.mensalidades ?? [];
    const idsBase = new Set(base.map((m) => m.id));
    return [...criadasLocais.filter((c) => !idsBase.has(c.id)), ...base].map(
      (item) => alteracoes[item.id] ?? item,
    );
  }, [dados?.mensalidades, criadasLocais, alteracoes]);

  function mostrarPopup(msg: string) {
    setPopup(msg);
    window.setTimeout(
      () => setPopup((atual) => (atual === msg ? null : atual)),
      3500,
    );
  }

  async function handleRegistrarBaixa(item: MensalidadeApi) {
    setProcessandoId(item.id);
    try {
      const atualizada = await requisitar<MensalidadeApi>(
        `/mensalidades/${item.id}/pagar`,
        { metodo: 'PATCH' },
      );
      const mesclada: MensalidadeApi = {
        ...item,
        ...atualizada,
        situacao: 'PAGO',
        pagamentoInformado: false,
        avisouPagamento: false,
      };
      setAlteracoes((p) => ({ ...p, [item.id]: mesclada }));
      mostrarPopup(
        `Pagamento de ${obterNomeAssociado(mesclada, associados)} (${formatarMesReferencia(mesclada.mesReferencia)}) confirmado como Pago.`,
      );
    } catch (excecao) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível registrar o pagamento.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  async function handleBaixarBoleto(item: MensalidadeApi) {
    setProcessandoId(item.id);
    try {
      await baixarBoletoPdfColaborador(item.id, item.mesReferencia);
      mostrarPopup(`Boleto PDF da mensalidade #${item.id} baixado.`);
    } catch (excecao) {
      mostrarPopup(
        excecao instanceof Error
          ? excecao.message
          : 'Não foi possível gerar ou baixar o boleto PDF.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  const filtradas = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return mensalidades.filter((item) => {
      const sit = normalizarSituacao(item.situacao);
      const bateStatus = filtroStatus === 'Todos' || sit === filtroStatus;
      const nome = obterNomeAssociado(item, associados).toLowerCase();
      const ref = formatarMesReferencia(item.mesReferencia).toLowerCase();
      const bateBusca =
        !t ||
        nome.includes(t) ||
        ref.includes(t) ||
        item.mesReferencia.toLowerCase().includes(t);
      return bateStatus && bateBusca;
    });
  }, [mensalidades, associados, busca, filtroStatus]);

  const somaPorSituacao = (sit: SituacaoMensalidade) =>
    mensalidades
      .filter((m) => normalizarSituacao(m.situacao) === sit)
      .reduce((acc, item) => acc + parseValorReais(item.valor), 0);

  return (
    <div className="space-y-5">
      <NavbarAssociado
        breadcrumb="Associação Exemplo / Mensalidades"
        titulo="Gestão financeira e mensalidades"
        subtitulo="Acompanhe mensalidades, lance cobranças, baixe boletos e confirme pagamentos informados."
        acao={
          <button
            type="button"
            onClick={() => setModalAberto(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold cursor-pointer"
          >
            + Nova mensalidade
          </button>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <CardResumoAssociado
          rotulo="Recebido"
          valor={formatarMoedaBrl(somaPorSituacao('PAGO'))}
          detalhe="Mensalidades pagas"
        />
        <CardResumoAssociado
          rotulo="Em aberto"
          valor={formatarMoedaBrl(somaPorSituacao('PENDENTE'))}
          detalhe="Aguardando pagamento"
        />
        <CardResumoAssociado
          rotulo="Em atraso"
          valor={formatarMoedaBrl(somaPorSituacao('ATRASADO'))}
          detalhe="Vencidas sem baixa"
        />
      </section>

      <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por associado ou referência (ex.: 12/2026)"
          aria-label="Buscar mensalidade"
          className="flex-1 h-10 px-4 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
        />
        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value as FiltroMensalidade)}
          aria-label="Filtrar por situação"
          className="h-10 px-3.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-teal-dark focus:outline-none focus:border-teal-primary sm:w-36 cursor-pointer"
        >
          <option value="Todos">Todos</option>
          <option value="PAGO">Pago</option>
          <option value="PENDENTE">Pendente</option>
          <option value="ATRASADO">Atrasado</option>
        </select>
      </section>

      <SecaoAssociado>
        <h2 className="text-base font-bold text-teal-dark">
          Lançamentos e mensalidades
        </h2>
        <p className="text-[11px] text-slate-400 mt-0.5">
          {filtradas.length}{' '}
          {filtradas.length === 1
            ? 'mensalidade encontrada'
            : 'mensalidades encontradas'}
        </p>

        {carregando && (
          <p className="py-10 text-center text-xs text-slate-400">
            Carregando mensalidades...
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
                  <th className="py-3 px-4">Referência</th>
                  <th className="py-3 px-4">Vencimento</th>
                  <th className="py-3 px-4">Valor</th>
                  <th className="py-3 px-4">Situação</th>
                  <th className="py-3 px-4 rounded-r-md">Ação</th>
                </tr>
              </thead>

              {filtradas.length === 0 ? (
                <tbody>
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      Nenhuma mensalidade encontrada com os filtros atuais.
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filtradas.map((item) => {
                    const situacao = normalizarSituacao(item.situacao);
                    const ocupada = processandoId === item.id;
                    const estilo = ESTILO_SITUACAO[situacao] ?? ESTILO_PADRAO;
                    const avisado =
                      situacao !== 'PAGO' &&
                      Boolean(
                        item.pagamentoInformado ||
                          item.avisouPagamento ||
                          item.comprovanteInformado,
                      );

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="py-4 px-4 align-top font-semibold text-teal-dark">
                          {obterNomeAssociado(item, associados)}
                        </td>
                        <td className="py-4 px-4 align-top text-slate-600">
                          {formatarMesReferencia(item.mesReferencia)}
                        </td>
                        <td className="py-4 px-4 align-top text-slate-500 whitespace-nowrap">
                          {formatarDataPtBr(item.dataVencimento)}
                        </td>
                        <td className="py-4 px-4 align-top font-semibold text-teal-dark whitespace-nowrap">
                          {formatarMoedaBrl(item.valor)}
                        </td>
                        <td className="py-4 px-4 align-top">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap ${estilo.texto}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${estilo.ponto}`}
                            />
                            {estilo.rotulo}
                          </span>
                          {avisado && (
                            <span className="block mt-1 text-[10px] font-semibold text-sky-700 bg-sky-50 border border-sky-200 rounded px-2 py-0.5 w-fit">
                              Associado informou pagamento
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          <div className="flex items-center gap-3 text-[11px] font-medium">
                            {situacao !== 'PAGO' && (
                              <button
                                type="button"
                                disabled={ocupada}
                                onClick={() => void handleRegistrarBaixa(item)}
                                className="text-teal-primary hover:underline disabled:opacity-50 cursor-pointer"
                              >
                                {ocupada
                                  ? 'Processando...'
                                  : avisado
                                    ? 'Confirmar e marcar como pago'
                                    : 'Marcar como pago'}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={ocupada}
                              onClick={() => void handleBaixarBoleto(item)}
                              className="text-slate-600 hover:underline disabled:opacity-50 cursor-pointer"
                            >
                              Boleto PDF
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
        <ModalNovaMensalidade
          associados={associados}
          onFechar={() => setModalAberto(false)}
          onCriada={(criada, msg) => {
            setCriadasLocais((p) => [criada, ...p]);
            setModalAberto(false);
            mostrarPopup(msg);
          }}
        />
      )}

      <ToastAssociado mensagem={popup} />
    </div>
  );
}