import { useState } from 'react';
import { ErroApi } from '../../api/cliente';
import {
  baixarBoletoMensalidade,
  listarMensalidades,
} from '../../api/mensalidades';
import { useCarregar } from '../../hooks/useCarregar';
import type { Mensalidade, SituacaoMensalidade } from '../../tipos/mensalidade';
import { CardResumoAssociado } from './components/card/CardResumoAssociado';
import { FooterAssociado } from './components/footer/FooterAssocaido';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';

function parseValorReais(valor: number | string): number {
  const numero = typeof valor === 'number' ? valor : Number(valor);
  return Number.isFinite(numero) ? numero : 0;
}

function formatarMoedaBrl(valor: number | string): string {
  return parseValorReais(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function formatarDataPtBr(dataIso?: string | null): string {
  if (!dataIso) {
    return '—';
  }

  const parteData = dataIso.slice(0, 10);
  const partes = parteData.split('-');

  if (partes.length === 3) {
    const [ano, mes, dia] = partes;
    return `${dia}/${mes}/${ano}`;
  }

  return dataIso;
}

function formatarMesReferencia(mesReferencia: string): string {
  const partes = mesReferencia.split('-');
  if (partes.length === 2) {
    const [ano, mes] = partes;
    return `${mes}/${ano}`;
  }
  return mesReferencia;
}

function rotuloSituacao(situacao: SituacaoMensalidade): string {
  switch (situacao) {
    case 'PAGA':
      return 'Pago';
    case 'VENCIDA':
      return 'Vencida';
    case 'PENDENTE':
      return 'Pendente';
  }
}

export function MeusPagamentos() {
  const {
    dados: mensalidades,
    erro: erroCarregamento,
    carregando,
    recarregar,
  } = useCarregar(listarMensalidades);

  const [baixandoId, setBaixandoId] = useState<number | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  const listaMensalidades = mensalidades ?? [];

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  async function handleBaixarBoleto(item: Mensalidade) {
    if (baixandoId !== null) return;

    setBaixandoId(item.id);
    try {
      await baixarBoletoMensalidade(item.id);
      mostrarPopup(
        `Boleto da referência ${formatarMesReferencia(item.mesReferencia)} baixado.`,
      );
    } catch (excecao: unknown) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível baixar o boleto.',
      );
    } finally {
      setBaixandoId(null);
    }
  }

  const totalPago = listaMensalidades
    .filter((item) => item.situacao === 'PAGA')
    .reduce((acc, item) => acc + parseValorReais(item.valor), 0);

  const quantidadePendentes = listaMensalidades.filter(
    (item) => item.situacao === 'PENDENTE',
  ).length;

  const quantidadeVencidas = listaMensalidades.filter(
    (item) => item.situacao === 'VENCIDA',
  ).length;

  const totalPagoFormatado = formatarMoedaBrl(totalPago);

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Financeiro"
          titulo="Meus pagamentos"
          subtitulo="Consulte mensalidades e comprovantes do seu vínculo."
        />

        {carregando && (
          <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-7">
            <p className="text-sm text-slate-600">
              Carregando mensalidades...
            </p>
          </section>
        )}

        {erroCarregamento && !carregando && (
          <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-7 flex flex-col gap-3">
            <p className="text-sm text-red-600">{erroCarregamento}</p>
            <div>
              <button
                type="button"
                onClick={recarregar}
                className="bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
              >
                Tentar novamente
              </button>
            </div>
          </section>
        )}

        {!carregando && !erroCarregamento && (
          <>
            {quantidadeVencidas > 0 && (
              <div className="mt-6 rounded-lg border border-amber-200/90 bg-amber-50/70 px-4 py-3.5 flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="w-5 h-5 rounded-full border border-amber-400 text-amber-600 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                >
                  !
                </span>
                <div>
                  <p className="text-xs font-semibold text-teal-dark">
                    Mensalidade vencida identificada
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Você possui {quantidadeVencidas}{' '}
                    {quantidadeVencidas === 1
                      ? 'mensalidade vencida'
                      : 'mensalidades vencidas'}
                    . Verifique o histórico abaixo e baixe o boleto se
                    necessário.
                  </p>
                </div>
              </div>
            )}

            <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <CardResumoAssociado
                rotulo="Pago"
                valor={totalPagoFormatado}
                detalhe="Mensalidades quitadas"
              />

              <CardResumoAssociado
                rotulo="Pendente"
                valor={quantidadePendentes}
                detalhe="Aguardando pagamento"
                destaqueDetalhe={false}
              />

              <CardResumoAssociado
                rotulo="Vencida"
                valor={quantidadeVencidas}
                detalhe="Requer acompanhamento"
                destaqueDetalhe={false}
              />
            </section>

            <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-5">
              <h2 className="text-sm font-bold text-teal-dark mb-4">
                Histórico financeiro
              </h2>

              {listaMensalidades.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">
                  Nenhuma mensalidade registrada para o seu vínculo no momento.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/90 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-400">
                        <th className="py-3 px-4 rounded-l-md">Referência</th>
                        <th className="py-3 px-4">Vencimento</th>
                        <th className="py-3 px-4">Valor</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 rounded-r-md">Ação</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100 text-xs">
                      {listaMensalidades.map((item) => {
                        const estaBaixando = baixandoId === item.id;

                        return (
                          <tr key={item.id}>
                            <td className="py-4 px-4 font-medium text-teal-dark whitespace-nowrap">
                              {formatarMesReferencia(item.mesReferencia)}
                            </td>
                            <td className="py-4 px-4 text-slate-500 whitespace-nowrap">
                              {formatarDataPtBr(item.dataVencimento)}
                            </td>
                            <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                              {formatarMoedaBrl(item.valor)}
                            </td>
                            <td className="py-4 px-4 whitespace-nowrap">
                              {item.situacao === 'PAGA' && (
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-primary">
                                  <span className="w-1.5 h-1.5 rounded-full bg-teal-primary" />
                                  {rotuloSituacao(item.situacao)}
                                </span>
                              )}
                              {item.situacao === 'VENCIDA' && (
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-rose-600">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                                  {rotuloSituacao(item.situacao)}
                                </span>
                              )}
                              {item.situacao === 'PENDENTE' && (
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-600">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                  {rotuloSituacao(item.situacao)}
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-4 whitespace-nowrap">
                              {item.situacao === 'PAGA' ? (
                                <span className="text-[11px] text-slate-400">
                                  Pago em {formatarDataPtBr(item.dataPagamento)}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={estaBaixando}
                                  onClick={() => handleBaixarBoleto(item)}
                                  className="text-[11px] font-semibold text-teal-dark hover:text-teal-primary disabled:opacity-60 transition-colors cursor-pointer"
                                >
                                  {estaBaixando
                                    ? 'Baixando boleto...'
                                    : 'Baixar boleto'}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>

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