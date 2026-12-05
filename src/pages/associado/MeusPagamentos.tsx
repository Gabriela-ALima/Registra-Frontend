import { useState } from 'react';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';
import { CardResumoAssociado } from './components/card/CardResumoAssociado';
import { FooterAssociado } from './components/footer/FooterAssocaido';

type StatusCobranca = 'Pago' | 'Pendente' | 'Atrasado';

interface LancamentoFinanceiro {
  id: string;
  associado: string;
  vencimento: string;
  valorCentavos: number;
  valorFormatado: string;
  status: StatusCobranca;
  detalhePagamento?: string;
  codigoPixFake: string;
}

const LANCAMENTOS_MOCK: LancamentoFinanceiro[] = [
  {
    id: '1',
    associado: 'Mariana Costa',
    vencimento: '10/09/2026',
    valorCentavos: 8000,
    valorFormatado: 'R$ 80,00',
    status: 'Pago',
    detalhePagamento: 'PIX • confirmado',
    codigoPixFake:
      '00020126580014BR.GOV.BCB.PIX0136associacao-exemplo-2026-09520400005303986540580.005802BR5918ASSOCIACAO EXEMPLO6009SAO PAULO62070503***6304A1B2',
  },
  {
    id: '2',
    associado: 'Mariana Costa',
    vencimento: '10/01/2024',
    valorCentavos: 8000,
    valorFormatado: 'R$ 80,00',
    status: 'Atrasado',
    codigoPixFake:
      '00020126580014BR.GOV.BCB.PIX0136associacao-exemplo-2024-01520400005303986540580.005802BR5918ASSOCIACAO EXEMPLO6009SAO PAULO62070503***6304F9E4',
  },
];

// Padrão ilustrativo para montar o QR Code visual fake
const MATRIZ_QR_FAKE = [
  '11111110101101111111',
  '10000010010101000001',
  '10111010110011011101',
  '10111010011101011101',
  '10111010101011011101',
  '10000010110101000001',
  '11111110101010111111',
  '00000000110110000000',
  '10110111011011101101',
  '01011010100101011010',
  '11001101110110110011',
  '01101010011010101101',
  '10110111101101110110',
  '00000000101011010011',
  '11111110110101101101',
  '10000010011011010010',
  '10111010101101111011',
  '10111010110101010101',
  '10111010011011101110',
  '11111110101101010111',
];

export function MeusPagamentos() {
  const [lancamentos, setLancamentos] =
    useState<LancamentoFinanceiro[]>(LANCAMENTOS_MOCK);
  const [cobrancaPixAberta, setCobrancaPixAberta] =
    useState<LancamentoFinanceiro | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  function abrirModalPix(lancamento: LancamentoFinanceiro) {
    setCopiado(false);
    setCobrancaPixAberta(lancamento);
  }

  function handleCopiarPix(codigo: string) {
    navigator.clipboard?.writeText(codigo).catch(() => {});
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 2000);
  }

  function handleConfirmarPagamentoFake() {
    if (!cobrancaPixAberta) return;

    const idAlvo = cobrancaPixAberta.id;
    const vencimentoAlvo = cobrancaPixAberta.vencimento;

    setLancamentos((anterior) =>
      anterior.map((item) =>
        item.id === idAlvo
          ? {
              ...item,
              status: 'Pago',
              detalhePagamento: 'PIX • simulado agora',
            }
          : item
      )
    );

    setCobrancaPixAberta(null);
    mostrarPopup(
      `Pagamento PIX simulado confirmado (vencimento ${vencimentoAlvo}).`
    );
  }

  const totalRecebidoCentavos = lancamentos
    .filter((item) => item.status === 'Pago')
    .reduce((acc, item) => acc + item.valorCentavos, 0);

  const quantidadePendentes = lancamentos.filter(
    (item) => item.status === 'Pendente'
  ).length;

  const quantidadeAtrasados = lancamentos.filter(
    (item) => item.status === 'Atrasado'
  ).length;

  const totalRecebidoFormatado = (totalRecebidoCentavos / 100).toLocaleString(
    'pt-BR',
    {
      style: 'currency',
      currency: 'BRL',
    }
  );

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Financeiro"
          titulo="Meus pagamentos"
          subtitulo="Consulte mensalidades e comprovantes do seu vínculo."
        />

        {quantidadeAtrasados > 0 && (
          <div className="mt-6 rounded-lg border border-amber-200/90 bg-amber-50/70 px-4 py-3.5 flex items-start gap-3">
            <span
              aria-hidden="true"
              className="w-5 h-5 rounded-full border border-amber-400 text-amber-600 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5"
            >
              !
            </span>
            <div>
              <p className="text-xs font-semibold text-teal-dark">
                Agendamentos temporariamente bloqueados
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Existe uma mensalidade vencida há mais de 30 dias. Simule o
                pagamento para liberar novas reservas.
              </p>
            </div>
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <CardResumoAssociado
            rotulo="Recebido"
            valor={totalRecebidoFormatado}
            detalhe="No período selecionado"
          />

          <CardResumoAssociado
            rotulo="Pendente"
            valor={quantidadePendentes}
            detalhe="Aguardando vencimento"
            destaqueDetalhe={false}
          />

          <CardResumoAssociado
            rotulo="Em atraso"
            valor={quantidadeAtrasados}
            detalhe="Requer acompanhamento"
            destaqueDetalhe={false}
          />
        </section>

        <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-5">
          <h2 className="text-sm font-bold text-teal-dark mb-4">
            Histórico financeiro
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-400">
                  <th className="py-3 px-4 rounded-l-md">Associado</th>
                  <th className="py-3 px-4">Vencimento</th>
                  <th className="py-3 px-4">Valor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 rounded-r-md">Ação</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-xs">
                {lancamentos.map((item) => (
                  <tr key={item.id}>
                    <td className="py-4 px-4 font-medium text-teal-dark whitespace-nowrap">
                      {item.associado}
                    </td>
                    <td className="py-4 px-4 text-slate-500 whitespace-nowrap">
                      {item.vencimento}
                    </td>
                    <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                      {item.valorFormatado}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {item.status === 'Pago' && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-primary">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-primary" />
                          Pago
                        </span>
                      )}
                      {item.status === 'Atrasado' && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-rose-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                          Atrasado
                        </span>
                      )}
                      {item.status === 'Pendente' && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          Pendente
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {item.status === 'Pago' ? (
                        <span className="text-[11px] text-slate-400">
                          {item.detalhePagamento ?? 'PIX • confirmado'}
                        </span>
                      ) : (
                        <div className="flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => abrirModalPix(item)}
                            className="text-[11px] font-semibold text-teal-dark hover:text-teal-primary transition-colors cursor-pointer"
                          >
                            Simular PIX
                          </button>
                          <button
                            type="button"
                            onClick={() => abrirModalPix(item)}
                            className="text-[11px] font-medium text-slate-500 hover:text-teal-dark transition-colors cursor-pointer"
                          >
                            Simular boleto
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {cobrancaPixAberta && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-pix"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Pagamento simulado • PIX
                </span>
                <h3
                  id="titulo-modal-pix"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  Pagar {cobrancaPixAberta.valorFormatado}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Vencimento em {cobrancaPixAberta.vencimento} •{' '}
                  {cobrancaPixAberta.associado}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCobrancaPixAberta(null)}
                className="text-xs text-slate-400 hover:text-teal-dark cursor-pointer"
              >
                Fechar ✕
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center justify-center bg-slate-50/80 border border-slate-200/80 rounded-lg p-5">
              <div
                aria-label="QR Code ilustrativo para simulação de pagamento PIX"
                className="w-40 h-40 bg-white p-2.5 rounded-md border border-slate-200 grid grid-cols-20 gap-[1px]"
              >
                {MATRIZ_QR_FAKE.flatMap((linha, i) =>
                  linha.split('').map((celula, j) => (
                    <span
                      key={`${i}-${j}`}
                      className={
                        celula === '1' ? 'bg-teal-dark' : 'bg-transparent'
                      }
                    />
                  ))
                )}
              </div>

              <span className="text-[10px] text-slate-400 mt-2.5">
                QR Code fictício para simulação de frontend
              </span>
            </div>

            <div className="mt-4">
              <label
                htmlFor="codigo-pix-fake"
                className="block text-[11px] font-medium text-slate-600 mb-1.5"
              >
                Código PIX copia e cola (simulado)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="codigo-pix-fake"
                  type="text"
                  readOnly
                  value={cobrancaPixAberta.codigoPixFake}
                  className="flex-1 h-9 px-3 rounded-md bg-slate-50 border border-slate-200 text-[11px] text-slate-600 truncate"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleCopiarPix(cobrancaPixAberta.codigoPixFake)
                  }
                  className="h-9 px-3 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-teal-dark whitespace-nowrap cursor-pointer"
                >
                  {copiado ? 'Copiado!' : 'Copiar'}
                </button>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCobrancaPixAberta(null)}
                className="px-3.5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarPagamentoFake}
                className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Confirmar pagamento PIX
              </button>
            </div>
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