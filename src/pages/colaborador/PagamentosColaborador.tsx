import { useCallback, useEffect, useMemo, useState } from 'react';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { CardResumoAssociado } from '../associado/components/card/CardResumoAssociado';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';
import {
  ErroApi,
  EVENTO_SESSAO_EXPIRADA,
  lerToken,
  removerToken,
  requisitar,
} from '../../api/cliente';

type SituacaoMensalidade = 'PAGO' | 'PENDENTE' | 'ATRASADO';
type FiltroMensalidade = 'Todos' | SituacaoMensalidade;

interface AssociadoResumoMensalidade {
  id: number;
  nomeCompleto: string;
  cpf?: string;
}

interface MensalidadeApi {
  id: number;
  associadoId?: number;
  associado?: AssociadoResumoMensalidade | null;
  mesReferencia: string;
  dataVencimento: string;
  dataPagamento?: string | null;
  valor: number | string;
  situacao: SituacaoMensalidade;
  pagamentoInformado?: boolean;
  avisouPagamento?: boolean;
  comprovanteInformado?: boolean;
}

function resolverUrlBaseApi(): string {
  const envUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }
  return 'http://localhost:4000';
}

function obterAnoAtual(): number {
  return new Date().getFullYear();
}

function obterHojeLocalIso(): string {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function obterMesReferenciaAtual(): string {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  return `${ano}-${mes}`;
}

function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function formatarData(dataIso: string): string {
  if (!dataIso) return '—';
  const parteData = dataIso.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(parteData)) {
    const [ano, mes, dia] = parteData.split('-');
    return `${dia}/${mes}/${ano}`;
  }
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return dataIso;
  return data.toLocaleDateString('pt-BR');
}

function formatarReferencia(mesReferencia: string): string {
  if (!mesReferencia) return '—';
  const partes = mesReferencia.split('-');
  if (partes.length === 2) {
    const [ano, mes] = partes;
    return `${mes}/${ano}`;
  }
  return mesReferencia;
}

function rotuloSituacao(situacao: SituacaoMensalidade): string {
  switch (situacao) {
    case 'PAGO':
      return 'Pago';
    case 'PENDENTE':
      return 'Pendente';
    case 'ATRASADO':
      return 'Atrasado';
  }
}

function associadoInformouPagamento(item: MensalidadeApi): boolean {
  return Boolean(
    item.pagamentoInformado ||
      item.avisouPagamento ||
      item.comprovanteInformado,
  );
}

function obterNomeAssociado(
  item: MensalidadeApi,
  associados: AssociadoResumoMensalidade[],
): string {
  if (item.associado?.nomeCompleto) {
    return item.associado.nomeCompleto;
  }
  if (item.associadoId) {
    const encontrado = associados.find((a) => a.id === item.associadoId);
    if (encontrado) {
      return encontrado.nomeCompleto;
    }
    return `Associado #${item.associadoId}`;
  }
  return 'Associado';
}

export function PagamentosColaborador() {
  const [mensalidades, setMensalidades] = useState<MensalidadeApi[]>([]);
  const [associados, setAssociados] = useState<AssociadoResumoMensalidade[]>(
    [],
  );
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<FiltroMensalidade>('Todos');

  const anoAtual = obterAnoAtual();
  const minMesReferencia = `${anoAtual}-01`;
  const minDataVencimento = `${anoAtual}-01-01`;

  const [modalAberto, setModalAberto] = useState(false);
  const [buscaAssociadoModal, setBuscaAssociadoModal] = useState('');
  const [associadoIdSelecionado, setAssociadoIdSelecionado] = useState('');
  const [mesReferencia, setMesReferencia] = useState(obterMesReferenciaAtual);
  const [dataVencimento, setDataVencimento] = useState(obterHojeLocalIso);
  const [valor, setValor] = useState('85,00');
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3500);
  }

  const recarregarMensalidades = useCallback(async () => {
    setCarregando(true);
    setErroCarga(null);
    try {
      const [listaMensalidades, listaAssociados] = await Promise.all([
        requisitar<MensalidadeApi[]>('/mensalidades'),
        requisitar<AssociadoResumoMensalidade[]>('/associados').catch(
          () => [] as AssociadoResumoMensalidade[],
        ),
      ]);
      setMensalidades(listaMensalidades);
      setAssociados(listaAssociados);
      if (listaAssociados.length > 0) {
        setAssociadoIdSelecionado(
          (atual) => atual || String(listaAssociados[0].id),
        );
      }
    } catch (excecao) {
      setErroCarga(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível carregar as mensalidades.',
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    let ativo = true;

    async function buscarInicial() {
      try {
        const [listaMensalidades, listaAssociados] = await Promise.all([
          requisitar<MensalidadeApi[]>('/mensalidades'),
          requisitar<AssociadoResumoMensalidade[]>('/associados').catch(
            () => [] as AssociadoResumoMensalidade[],
          ),
        ]);
        if (!ativo) return;
        setMensalidades(listaMensalidades);
        setAssociados(listaAssociados);
        setErroCarga(null);
        if (listaAssociados.length > 0) {
          setAssociadoIdSelecionado(
            (atual) => atual || String(listaAssociados[0].id),
          );
        }
      } catch (excecao) {
        if (!ativo) return;
        setErroCarga(
          excecao instanceof ErroApi
            ? excecao.mensagens.join(' ')
            : 'Não foi possível carregar as mensalidades.',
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

  const associadosFiltradosModal = useMemo(() => {
    const termo = buscaAssociadoModal.trim().toLowerCase();
    if (!termo) return associados;
    return associados.filter(
      (a) =>
        a.nomeCompleto.toLowerCase().includes(termo) ||
        (a.cpf ?? '').toLowerCase().includes(termo),
    );
  }, [associados, buscaAssociadoModal]);

  function abrirModalNovaCobranca() {
    setBuscaAssociadoModal('');
    setAssociadoIdSelecionado(
      associados.length > 0 ? String(associados[0].id) : '',
    );
    setMesReferencia(obterMesReferenciaAtual());
    setDataVencimento(obterHojeLocalIso());
    setValor('85,00');
    setErroForm(null);
    setModalAberto(true);
  }

  async function handleCriarCobranca(e: React.FormEvent) {
    e.preventDefault();

    const idAssociado = Number(associadoIdSelecionado);
    if (!Number.isInteger(idAssociado) || idAssociado <= 0) {
      setErroForm('Selecione o associado pelo nome.');
      return;
    }

    const anoVigente = obterAnoAtual();
    const refLimpa = mesReferencia.trim();
    const vencLimpo = dataVencimento.trim();

    const matchRef = /^(\d{4})-(\d{2})$/.exec(refLimpa);
    if (!matchRef) {
      setErroForm('Informe o mês de referência no formato AAAA-MM.');
      return;
    }

    const anoRef = Number(matchRef[1]);
    const mesRef = Number(matchRef[2]);
    if (mesRef < 1 || mesRef > 12 || anoRef < anoVigente) {
      setErroForm(
        `O mês de referência não pode ser anterior ao ano de ${anoVigente}.`,
      );
      return;
    }

    const matchVenc = /^(\d{4})-(\d{2})-(\d{2})$/.exec(vencLimpo);
    if (!matchVenc) {
      setErroForm(
        'Informe uma data de vencimento completa no formato AAAA-MM-DD.',
      );
      return;
    }

    const anoVenc = Number(matchVenc[1]);
    if (anoVenc < anoVigente) {
      setErroForm(
        `A data de vencimento não pode ser anterior ao ano de ${anoVigente}.`,
      );
      return;
    }

    const valorNumerico = Number(valor.replace(/\./g, '').replace(',', '.'));
    if (Number.isNaN(valorNumerico) || valorNumerico <= 0) {
      setErroForm('Informe um valor válido.');
      return;
    }

    setSalvando(true);
    setErroForm(null);

    try {
      const criada = await requisitar<MensalidadeApi>('/mensalidades', {
        metodo: 'POST',
        corpo: {
          associadoId: idAssociado,
          mesReferencia: refLimpa,
          dataVencimento: vencLimpo,
          valor: valorNumerico,
        },
      });

      setMensalidades((anterior) => [criada, ...anterior]);
      setModalAberto(false);
      mostrarPopup(
        `Mensalidade ${formatarReferencia(criada.mesReferencia)} gerada • Vencimento ${formatarData(criada.dataVencimento)}.`,
      );
    } catch (excecao) {
      if (excecao instanceof ErroApi) {
        setErroForm(
          excecao.status === 409
            ? 'Já existe mensalidade cadastrada para este associado no mês de referência informado.'
            : excecao.mensagens.join(' '),
        );
      } else {
        setErroForm('Não foi possível gerar a mensalidade.');
      }
    } finally {
      setSalvando(false);
    }
  }

  async function handleRegistrarBaixa(item: MensalidadeApi) {
    setProcessandoId(item.id);
    try {
      const atualizada = await requisitar<MensalidadeApi>(
        `/mensalidades/${item.id}/pagar`,
        {
          metodo: 'PATCH',
        },
      );

      setMensalidades((anterior) =>
        anterior.map((m) =>
          m.id === item.id
            ? {
                ...m,
                ...atualizada,
                situacao: 'PAGO',
                pagamentoInformado: false,
                avisouPagamento: false,
              }
            : m,
        ),
      );
      mostrarPopup(
        `Pagamento de ${obterNomeAssociado(atualizada, associados)} (${formatarReferencia(atualizada.mesReferencia)}) confirmado como Pago.`,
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
      const token = lerToken();
      if (!token) {
        throw new Error(
          'Sessão sem token de autenticação. Faça login novamente.',
        );
      }

      const baseUrl = resolverUrlBaseApi();
      const resposta = await fetch(`${baseUrl}/mensalidades/${item.id}/boleto`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!resposta.ok) {
        if (resposta.status === 401) {
          removerToken();
          window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
          throw new Error('Sessão expirada ou não autorizada (401).');
        }

        let detalheErro = `Erro ${resposta.status} ao baixar o boleto.`;
        try {
          const textoErro = await resposta.text();
          if (textoErro) {
            const parsed = JSON.parse(textoErro) as {
              message?: string | string[];
            };
            if (Array.isArray(parsed.message)) {
              detalheErro = parsed.message.join(' ');
            } else if (typeof parsed.message === 'string') {
              detalheErro = parsed.message;
            }
          }
        } catch {
          // Mantém mensagem padrão caso resposta não seja JSON
        }
        throw new Error(detalheErro);
      }

      const blob = await resposta.blob();
      if (blob.size === 0) {
        throw new Error('O arquivo PDF do boleto veio vazio.');
      }

      const pdfBlob =
        blob.type === 'application/pdf'
          ? blob
          : new Blob([blob], { type: 'application/pdf' });

      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `boleto-mensalidade-${item.id}-${item.mesReferencia || 'cobranca'}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1500);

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

  const mensalidadesFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return mensalidades.filter((item) => {
      const bateStatus =
        filtroStatus === 'Todos' || item.situacao === filtroStatus;
      const nome = obterNomeAssociado(item, associados).toLowerCase();
      const ref = formatarReferencia(item.mesReferencia).toLowerCase();

      const bateBusca =
        !termo ||
        nome.includes(termo) ||
        ref.includes(termo) ||
        item.mesReferencia.toLowerCase().includes(termo);

      return bateStatus && bateBusca;
    });
  }, [mensalidades, associados, busca, filtroStatus]);

  const totalPago = mensalidades
    .filter((m) => m.situacao === 'PAGO')
    .reduce((acc, item) => acc + Number(item.valor), 0);

  const totalPendente = mensalidades
    .filter((m) => m.situacao === 'PENDENTE')
    .reduce((acc, item) => acc + Number(item.valor), 0);

  const totalAtrasado = mensalidades
    .filter((m) => m.situacao === 'ATRASADO')
    .reduce((acc, item) => acc + Number(item.valor), 0);

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div className="space-y-5">
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Mensalidades"
          titulo="Gestão financeira e mensalidades"
          subtitulo="Acompanhe mensalidades, lance cobranças, baixe boletos e confirme pagamentos informados."
          acao={
            <button
              type="button"
              onClick={abrirModalNovaCobranca}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>+ Nova mensalidade</span>
            </button>
          }
        />

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <CardResumoAssociado
            rotulo="Recebido"
            valor={formatarMoeda(totalPago)}
            detalhe="Mensalidades pagas"
          />
          <CardResumoAssociado
            rotulo="Em aberto"
            valor={formatarMoeda(totalPendente)}
            detalhe="Aguardando pagamento"
          />
          <CardResumoAssociado
            rotulo="Em atraso"
            valor={formatarMoeda(totalAtrasado)}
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
            onChange={(e) =>
              setFiltroStatus(e.target.value as FiltroMensalidade)
            }
            aria-label="Filtrar por situação"
            className="h-10 px-3.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-teal-dark focus:outline-none focus:border-teal-primary sm:w-36 cursor-pointer"
          >
            <option value="Todos">Todos</option>
            <option value="PAGO">Pago</option>
            <option value="PENDENTE">Pendente</option>
            <option value="ATRASADO">Atrasado</option>
          </select>
        </section>

        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-teal-dark">
            Lançamentos e mensalidades
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {mensalidadesFiltradas.length}{' '}
            {mensalidadesFiltradas.length === 1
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
                onClick={recarregarMensalidades}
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

                {mensalidadesFiltradas.length === 0 ? (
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
                    {mensalidadesFiltradas.map((item) => {
                      const estaProcessando = processandoId === item.id;
                      const avisadoPeloAssociado =
                        item.situacao !== 'PAGO' &&
                        associadoInformouPagamento(item);

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/50">
                          <td className="py-4 px-4 align-top font-semibold text-teal-dark">
                            {obterNomeAssociado(item, associados)}
                          </td>

                          <td className="py-4 px-4 align-top text-slate-600">
                            {formatarReferencia(item.mesReferencia)}
                          </td>

                          <td className="py-4 px-4 align-top text-slate-500 whitespace-nowrap">
                            {formatarData(item.dataVencimento)}
                          </td>

                          <td className="py-4 px-4 align-top font-semibold text-teal-dark whitespace-nowrap">
                            {formatarMoeda(Number(item.valor))}
                          </td>

                          <td className="py-4 px-4 align-top">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap ${
                                item.situacao === 'PAGO'
                                  ? 'text-emerald-700'
                                  : item.situacao === 'PENDENTE'
                                    ? 'text-amber-700'
                                    : 'text-rose-600'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  item.situacao === 'PAGO'
                                    ? 'bg-emerald-600'
                                    : item.situacao === 'PENDENTE'
                                      ? 'bg-amber-600'
                                      : 'bg-rose-600'
                                }`}
                              />
                              {rotuloSituacao(item.situacao)}
                            </span>

                            {avisadoPeloAssociado && (
                              <span className="block mt-1 text-[10px] font-semibold text-sky-700 bg-sky-50 border border-sky-200 rounded px-2 py-0.5 w-fit">
                                Associado informou pagamento
                              </span>
                            )}
                          </td>

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <div className="flex items-center gap-3 text-[11px] font-medium">
                              {item.situacao !== 'PAGO' && (
                                <button
                                  type="button"
                                  disabled={estaProcessando}
                                  onClick={() => handleRegistrarBaixa(item)}
                                  className="text-teal-primary hover:underline disabled:opacity-50 cursor-pointer"
                                >
                                  {estaProcessando
                                    ? 'Processando...'
                                    : avisadoPeloAssociado
                                      ? 'Confirmar e marcar como pago'
                                      : 'Marcar como pago'}
                                </button>
                              )}

                              <button
                                type="button"
                                disabled={estaProcessando}
                                onClick={() => handleBaixarBoleto(item)}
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
        </section>
      </div>

      {modalAberto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-mensalidade"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Associação Exemplo / Mensalidades
                </span>
                <h2
                  id="titulo-modal-mensalidade"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  Nova mensalidade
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

            <form onSubmit={handleCriarCobranca} className="mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="buscar-associado-modal"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Buscar associado pelo nome
                </label>
                <input
                  id="buscar-associado-modal"
                  type="text"
                  value={buscaAssociadoModal}
                  onChange={(e) => setBuscaAssociadoModal(e.target.value)}
                  placeholder="Digite o nome do associado..."
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary mb-2"
                />

                <label
                  htmlFor="select-associado-modal"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Associado
                </label>
                <select
                  id="select-associado-modal"
                  value={associadoIdSelecionado}
                  onChange={(e) => {
                    setAssociadoIdSelecionado(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark focus:outline-none focus:border-teal-primary cursor-pointer"
                >
                  {associadosFiltradosModal.length === 0 ? (
                    <option value="">Nenhum associado encontrado</option>
                  ) : (
                    associadosFiltradosModal.map((assoc) => (
                      <option key={assoc.id} value={String(assoc.id)}>
                        {assoc.nomeCompleto}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="referencia-mensalidade"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Mês referência (a partir de {anoAtual})
                  </label>
                  <input
                    id="referencia-mensalidade"
                    type="month"
                    min={minMesReferencia}
                    value={mesReferencia}
                    onChange={(e) => {
                      setMesReferencia(e.target.value);
                      if (erroForm) setErroForm(null);
                    }}
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="vencimento-mensalidade"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Vencimento (a partir de {anoAtual})
                  </label>
                  <input
                    id="vencimento-mensalidade"
                    type="date"
                    min={minDataVencimento}
                    value={dataVencimento}
                    onChange={(e) => {
                      setDataVencimento(e.target.value);
                      if (erroForm) setErroForm(null);
                    }}
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="valor-mensalidade"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Valor (R$)
                </label>
                <input
                  id="valor-mensalidade"
                  type="text"
                  value={valor}
                  onChange={(e) => {
                    setValor(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  placeholder="85,00"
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
                  {salvando ? 'Gerando...' : 'Gerar mensalidade'}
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