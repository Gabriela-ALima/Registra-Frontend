import { useMemo, useState } from 'react';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { CardResumoAssociado } from '../associado/components/card/CardResumoAssociado';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';

type StatusPagamentoColaborador = 'Pago' | 'Pendente' | 'Atrasado';

interface PagamentoColaboradorItem {
  id: string;
  associado: string;
  referencia: string;
  vencimento: string;
  valor: number;
  formaPagamento: string;
  status: StatusPagamentoColaborador;
}

const PAGAMENTOS_COLABORADOR_MOCK: PagamentoColaboradorItem[] = [
  {
    id: '1',
    associado: 'Mariana Costa',
    referencia: 'Mensalidade Novembro/2026',
    vencimento: '10/11/2026',
    valor: 85.0,
    formaPagamento: 'PIX',
    status: 'Pago',
  },
  {
    id: '2',
    associado: 'João Oliveira',
    referencia: 'Mensalidade Novembro/2026',
    vencimento: '10/11/2026',
    valor: 85.0,
    formaPagamento: 'Boleto',
    status: 'Pendente',
  },
  {
    id: '3',
    associado: 'Carlos Souza',
    referencia: 'Taxa de Adesão',
    vencimento: '02/11/2026',
    valor: 120.0,
    formaPagamento: 'PIX',
    status: 'Pendente',
  },
  {
    id: '4',
    associado: 'Helena Lima',
    referencia: 'Mensalidade Outubro/2026',
    vencimento: '10/10/2026',
    valor: 85.0,
    formaPagamento: 'Boleto',
    status: 'Atrasado',
  },
];

function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function PagamentosColaborador() {
  const [pagamentos, setPagamentos] = useState<PagamentoColaboradorItem[]>(
    PAGAMENTOS_COLABORADOR_MOCK
  );
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<
    'Todos' | StatusPagamentoColaborador
  >('Todos');

  const [modalAberto, setModalAberto] = useState(false);
  const [associado, setAssociado] = useState('');
  const [referencia, setReferencia] = useState('');
  const [vencimento, setVencimento] = useState('');
  const [valor, setValor] = useState('85,00');
  const [formaPagamento, setFormaPagamento] = useState('PIX');
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  function abrirModalNovaCobranca() {
    setAssociado('');
    setReferencia('');
    setVencimento('');
    setValor('85,00');
    setFormaPagamento('PIX');
    setErroForm(null);
    setModalAberto(true);
  }

  function handleCriarCobranca(e: React.FormEvent) {
    e.preventDefault();

    if (!associado.trim() || !referencia.trim() || !vencimento.trim()) {
      setErroForm('Preencha associado, referência e data de vencimento.');
      return;
    }

    const valorNumerico = Number(valor.replace(/\./g, '').replace(',', '.'));
    if (Number.isNaN(valorNumerico) || valorNumerico <= 0) {
      setErroForm('Informe um valor válido.');
      return;
    }

    const novaCobranca: PagamentoColaboradorItem = {
      id: `${Date.now()}`,
      associado: associado.trim(),
      referencia: referencia.trim(),
      vencimento: vencimento.trim(),
      valor: valorNumerico,
      formaPagamento,
      status: 'Pendente',
    };

    setPagamentos((anterior) => [novaCobranca, ...anterior]);
    setModalAberto(false);
    mostrarPopup(
      `Cobrança de ${formatarMoeda(valorNumerico)} gerada para ${novaCobranca.associado}.`
    );
  }

  function handleRegistrarBaixa(item: PagamentoColaboradorItem) {
    setPagamentos((anterior) =>
      anterior.map((p) => (p.id === item.id ? { ...p, status: 'Pago' } : p))
    );
    mostrarPopup(
      `Pagamento de ${item.associado} (${item.referencia}) baixado como Pago.`
    );
  }

  const pagamentosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return pagamentos.filter((item) => {
      const bateStatus =
        filtroStatus === 'Todos' || item.status === filtroStatus;
      const bateBusca =
        !termo ||
        item.associado.toLowerCase().includes(termo) ||
        item.referencia.toLowerCase().includes(termo);

      return bateStatus && bateBusca;
    });
  }, [pagamentos, busca, filtroStatus]);

  const totalPago = pagamentos
    .filter((p) => p.status === 'Pago')
    .reduce((acc, item) => acc + item.valor, 0);

  const totalPendente = pagamentos
    .filter((p) => p.status === 'Pendente')
    .reduce((acc, item) => acc + item.valor, 0);

  const totalAtrasado = pagamentos
    .filter((p) => p.status === 'Atrasado')
    .reduce((acc, item) => acc + item.valor, 0);

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div className="space-y-5">
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Pagamentos"
          titulo="Gestão financeira e pagamentos"
          subtitulo="Acompanhe mensalidades, lance cobranças e registre baixas de pagamento."
          acao={
            <button
              type="button"
              onClick={abrirModalNovaCobranca}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>+ Nova cobrança</span>
            </button>
          }
        />

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <CardResumoAssociado
            rotulo="Recebido"
            valor={formatarMoeda(totalPago)}
            detalhe="Lançamentos quitados"
          />
          <CardResumoAssociado
            rotulo="Em aberto"
            valor={formatarMoeda(totalPendente)}
            detalhe="Aguardando pagamento"
          />
          <CardResumoAssociado
            rotulo="Em atraso"
            valor={formatarMoeda(totalAtrasado)}
            detalhe="Vencidos sem baixa"
          />
        </section>

        <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por associado ou referência"
            aria-label="Buscar lançamento"
            className="flex-1 h-10 px-4 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
          />

          <select
            value={filtroStatus}
            onChange={(e) =>
              setFiltroStatus(
                e.target.value as 'Todos' | StatusPagamentoColaborador
              )
            }
            aria-label="Filtrar por status"
            className="h-10 px-3.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-teal-dark focus:outline-none focus:border-teal-primary sm:w-36 cursor-pointer"
          >
            <option value="Todos">Todos</option>
            <option value="Pago">Pago</option>
            <option value="Pendente">Pendente</option>
            <option value="Atrasado">Atrasado</option>
          </select>
        </section>

        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-teal-dark">
            Lançamentos e mensalidades
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {pagamentosFiltrados.length}{' '}
            {pagamentosFiltrados.length === 1
              ? 'lançamento encontrado'
              : 'lançamentos encontrados'}
          </p>

          <div className="overflow-x-auto mt-5">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/80 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-400">
                  <th className="py-3 px-4 rounded-l-md">Associado</th>
                  <th className="py-3 px-4">Referência</th>
                  <th className="py-3 px-4">Vencimento</th>
                  <th className="py-3 px-4">Valor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 rounded-r-md">Ação</th>
                </tr>
              </thead>

              {pagamentosFiltrados.length === 0 ? (
                <tbody>
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      Nenhum lançamento encontrado com os filtros atuais.
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-slate-100 text-xs">
                  {pagamentosFiltrados.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50">
                      <td className="py-4 px-4 align-top font-semibold text-teal-dark">
                        {item.associado}
                      </td>

                      <td className="py-4 px-4 align-top">
                        <span className="text-slate-600 block">
                          {item.referencia}
                        </span>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          Via {item.formaPagamento}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-top text-slate-500 whitespace-nowrap">
                        {item.vencimento}
                      </td>

                      <td className="py-4 px-4 align-top font-semibold text-teal-dark whitespace-nowrap">
                        {formatarMoeda(item.valor)}
                      </td>

                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                            item.status === 'Pago'
                              ? 'text-emerald-700'
                              : item.status === 'Pendente'
                              ? 'text-amber-700'
                              : 'text-rose-600'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.status === 'Pago'
                                ? 'bg-emerald-600'
                                : item.status === 'Pendente'
                                ? 'bg-amber-600'
                                : 'bg-rose-600'
                            }`}
                          />
                          {item.status}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        {item.status !== 'Pago' ? (
                          <button
                            type="button"
                            onClick={() => handleRegistrarBaixa(item)}
                            className="text-[11px] font-medium text-teal-primary hover:underline cursor-pointer"
                          >
                            Registrar baixa
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Quitado
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              )}
            </table>
          </div>
        </section>
      </div>

      {modalAberto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-cobranca"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Associação Exemplo / Pagamentos
                </span>
                <h2
                  id="titulo-modal-cobranca"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  Nova cobrança
                </h2>
              </div>

              <button
                type="button"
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
                  htmlFor="associado-cobranca"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Associado
                </label>
                <input
                  id="associado-cobranca"
                  type="text"
                  value={associado}
                  onChange={(e) => {
                    setAssociado(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  placeholder="Ex.: Mariana Costa"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="referencia-cobranca"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Referência / Descrição
                </label>
                <input
                  id="referencia-cobranca"
                  type="text"
                  value={referencia}
                  onChange={(e) => {
                    setReferencia(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  placeholder="Ex.: Mensalidade Dezembro/2026"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="vencimento-cobranca"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Vencimento
                  </label>
                  <input
                    id="vencimento-cobranca"
                    type="text"
                    value={vencimento}
                    onChange={(e) => {
                      setVencimento(e.target.value);
                      if (erroForm) setErroForm(null);
                    }}
                    placeholder="DD/MM/AAAA"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="valor-cobranca"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Valor (R$)
                  </label>
                  <input
                    id="valor-cobranca"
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

                <div>
                  <label
                    htmlFor="forma-cobranca"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Forma
                  </label>
                  <select
                    id="forma-cobranca"
                    value={formaPagamento}
                    onChange={(e) => setFormaPagamento(e.target.value)}
                    className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark focus:outline-none focus:border-teal-primary cursor-pointer"
                  >
                    <option value="PIX">PIX</option>
                    <option value="Boleto">Boleto</option>
                    <option value="Cartão">Cartão</option>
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
                  onClick={() => setModalAberto(false)}
                  className="px-3.5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Gerar cobrança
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