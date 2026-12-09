import { useCallback, useEffect, useMemo, useState } from 'react';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { CardResumoAssociado } from '../associado/components/card/CardResumoAssociado';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';
import { ErroApi, requisitar } from '../../api/cliente';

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

function obterNomeAssociado(item: MensalidadeApi): string {
  if (item.associado?.nomeCompleto) {
    return item.associado.nomeCompleto;
  }
  if (item.associadoId) {
    return `Associado #${item.associadoId}`;
  }
  return 'Associado';
}

export function PagamentosColaborador() {
  const [mensalidades, setMensalidades] = useState<MensalidadeApi[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<FiltroMensalidade>('Todos');

  const [modalAberto, setModalAberto] = useState(false);
  const [associadoIdInput, setAssociadoIdInput] = useState('');
  const [mesReferencia, setMesReferencia] = useState('2026-12');
  const [dataVencimento, setDataVencimento] = useState('');
  const [valor, setValor] = useState('85,00');
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  const recarregarMensalidades = useCallback(async () => {
    setCarregando(true);
    setErroCarga(null);
    try {
      const lista = await requisitar<MensalidadeApi[]>('/mensalidades');
      setMensalidades(lista);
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
        const lista = await requisitar<MensalidadeApi[]>('/mensalidades');
        if (!ativo) return;
        setMensalidades(lista);
        setErroCarga(null);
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

  function abrirModalNovaCobranca() {
    setAssociadoIdInput('');
    setMesReferencia('2026-12');
    setDataVencimento('');
    setValor('85,00');
    setErroForm(null);
    setModalAberto(true);
  }

  async function handleCriarCobranca(e: React.FormEvent) {
    e.preventDefault();

    const idAssociado = Number(associadoIdInput.trim());
    if (!Number.isInteger(idAssociado) || idAssociado <= 0) {
      setErroForm('Informe um ID de associado válido.');
      return;
    }

    if (!mesReferencia.trim() || !dataVencimento.trim()) {
      setErroForm('Preencha o mês de referência e a data de vencimento.');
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
          mesReferencia: mesReferencia.trim(),
          dataVencimento: dataVencimento.trim(),
          valor: valorNumerico,
        },
      });

      setMensalidades((anterior) => [criada, ...anterior]);
      setModalAberto(false);
      mostrarPopup(
        `Mensalidade de ${formatarMoeda(Number(criada.valor))} gerada.`,
      );
    } catch (excecao) {
      setErroForm(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível gerar a mensalidade.',
      );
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
        anterior.map((m) => (m.id === item.id ? atualizada : m)),
      );
      mostrarPopup(
        `Pagamento de ${obterNomeAssociado(atualizada)} (${formatarReferencia(atualizada.mesReferencia)}) registrado.`,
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
      const token =
        localStorage.getItem('token') ??
        localStorage.getItem('access_token') ??
        '';
      const baseUrl =
        (import.meta.env.VITE_API_URL as string | undefined)?.replace(
          /\/+$/,
          '',
        ) ?? '';

      const resposta = await fetch(`${baseUrl}/mensalidades/${item.id}/boleto`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!resposta.ok) {
        throw new Error('Falha ao baixar o boleto');
      }

      const blob = await resposta.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `mensalidade-${item.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      mostrarPopup('Não foi possível gerar ou baixar o boleto PDF.');
    } finally {
      setProcessandoId(null);
    }
  }

  const mensalidadesFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return mensalidades.filter((item) => {
      const bateStatus =
        filtroStatus === 'Todos' || item.situacao === filtroStatus;
      const nome = obterNomeAssociado(item).toLowerCase();
      const ref = formatarReferencia(item.mesReferencia).toLowerCase();

      const bateBusca =
        !termo ||
        nome.includes(termo) ||
        ref.includes(termo) ||
        item.mesReferencia.toLowerCase().includes(termo);

      return bateStatus && bateBusca;
    });
  }, [mensalidades, busca, filtroStatus]);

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
          subtitulo="Acompanhe mensalidades, lance cobranças, baixe boletos e registre pagamentos."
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
            placeholder="Buscar por associado ou referência (ex.: 11/2026)"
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

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/50">
                          <td className="py-4 px-4 align-top font-semibold text-teal-dark">
                            {obterNomeAssociado(item)}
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

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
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
                                    : 'Registrar pagamento'}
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
                  htmlFor="associado-id-mensalidade"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  ID do associado
                </label>
                <input
                  id="associado-id-mensalidade"
                  type="number"
                  min={1}
                  value={associadoIdInput}
                  onChange={(e) => {
                    setAssociadoIdInput(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  placeholder="Ex.: 1"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="referencia-mensalidade"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Mês referência (AAAA-MM)
                  </label>
                  <input
                    id="referencia-mensalidade"
                    type="text"
                    value={mesReferencia}
                    onChange={(e) => {
                      setMesReferencia(e.target.value);
                      if (erroForm) setErroForm(null);
                    }}
                    placeholder="2026-12"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="vencimento-mensalidade"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Vencimento
                  </label>
                  <input
                    id="vencimento-mensalidade"
                    type="date"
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