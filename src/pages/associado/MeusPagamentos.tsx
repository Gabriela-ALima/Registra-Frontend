import { useState } from 'react';
import { ErroApi } from '../../api/cliente';
import {
  baixarBoletoMensalidade,
  listarMensalidades,
} from '../../api/mensalidades';
import { useCarregar } from '../../hooks/useCarregar';
import type { Mensalidade, SituacaoMensalidade } from '../../tipos/mensalidade';
import {
  formatarDataPtBr,
  formatarMesReferencia,
  formatarMoedaBrl,
  parseValorReais,
} from '../../utils/formatadores';
import { CardResumoAssociado } from './components/card/CardResumoAssociado';
import { SecaoAssociado } from './components/card/SecaoAssociado';
import { EstadoCarregamentoAssociado } from './components/estado/EstadoCarregamentoAssociado';
import { ToastAssociado } from './components/estado/ToastAssociado';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';

const ESTILO_SITUACAO: Record<
  SituacaoMensalidade,
  { rotulo: string; texto: string; ponto: string }
> = {
  PAGA: {
    rotulo: 'Pago',
    texto: 'text-teal-primary',
    ponto: 'bg-teal-primary',
  },
  VENCIDA: {
    rotulo: 'Vencida',
    texto: 'text-rose-600',
    ponto: 'bg-rose-600',
  },
  PENDENTE: {
    rotulo: 'Pendente',
    texto: 'text-amber-600',
    ponto: 'bg-amber-500',
  },
};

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

  const exibirConteudo = !carregando && !erroCarregamento;

  return (
    <div className="space-y-5">
      <NavbarAssociado
        breadcrumb="Associação Exemplo / Financeiro"
        titulo="Meus pagamentos"
        subtitulo="Consulte mensalidades e comprovantes do seu vínculo."
      />

      <EstadoCarregamentoAssociado
        carregando={carregando}
        erro={erroCarregamento}
        mensagemCarregando="Carregando mensalidades..."
        onTentarNovamente={recarregar}
      />

      {exibirConteudo && (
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
              valor={formatarMoedaBrl(totalPago)}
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

          <SecaoAssociado className="mt-5">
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
                      const estilo = ESTILO_SITUACAO[item.situacao];

                      return (
                        <tr key={item.id}>
                          <td className="py-4 px-4 font-medium text-teal-dark whitespace-nowrap">
                            {formatarMesReferencia(item.mesReferencia)}
                          </td>
                          <td className="py-4 px-4 text-slate-500 whitespace-nowrap">
                            {formatarDataPtBr(item.dataVencimento ?? undefined)}
                          </td>
                          <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                            {formatarMoedaBrl(item.valor)}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${estilo.texto}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${estilo.ponto}`}
                              />
                              {estilo.rotulo}
                            </span>
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            {item.situacao === 'PAGA' ? (
                              <span className="text-[11px] text-slate-400">
                                Pago em{' '}
                                {formatarDataPtBr(
                                  item.dataPagamento ?? undefined,
                                )}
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
          </SecaoAssociado>
        </>
      )}

      <ToastAssociado mensagem={popupMensagem} />
    </div>
  );
}