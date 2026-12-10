import { Link, useNavigate } from 'react-router-dom';
import { buscarIndicadores } from '../../api/dashboard';
import { useCarregar } from '../../hooks/useCarregar';
import { formatarPlural } from '../../utils/formatadores';
import { CardResumoAssociado } from '../associado/components/card/CardResumoAssociado';
import { EstadoCarregamentoAssociado } from '../associado/components/estado/EstadoCarregamentoAssociado';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import {
  GraficoBarrasFinanceiro,
  GraficoParticipacaoOperacional,
  GraficoRoscaAssociados,
} from './components/dashboard/GraficosVisaoGeral';

export function VisaoGeralColaborador() {
  const navigate = useNavigate();
  const { dados, erro, carregando, recarregar } =
    useCarregar(buscarIndicadores);

  return (
    <div className="space-y-5">
      <NavbarAssociado
        breadcrumb="Associação Exemplo / Visão geral"
        titulo="A gestão da Associação Exemplo em perspectiva."
        subtitulo="Acompanhe cadastros, participação, eventos e sustentabilidade em um só lugar."
        acao={
          <button
            type="button"
            onClick={() =>
              navigate('/colaborador/associados', {
                state: { abrirModalNovo: true },
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>+ Novo associado</span>
          </button>
        }
      />

      <EstadoCarregamentoAssociado
        carregando={carregando}
        erro={erro}
        mensagemCarregando="Carregando indicadores..."
        onTentarNovamente={recarregar}
      />

      {dados && (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">
            <CardResumoAssociado
              rotulo="Associados cadastrados"
              valor={dados.associados.total}
              detalhe={formatarPlural(
                dados.associados.ativos,
                'vínculo ativo',
                'vínculos ativos',
              )}
            />

            <CardResumoAssociado
              rotulo="Mensalidades pendentes"
              valor={dados.financeiro.pendentes}
              detalhe={`${dados.financeiro.pagas} pagas • ${dados.financeiro.vencidas} vencidas`}
            />

            <CardResumoAssociado
              rotulo="Eventos cadastrados"
              valor={dados.eventos.total}
              detalhe={`${formatarPlural(dados.eventos.totalInscricoes, 'inscrição', 'inscrições')} • ${formatarPlural(dados.reservas.total, 'reserva', 'reservas')}`}
            />
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">
            <GraficoBarrasFinanceiro
              pagas={dados.financeiro.pagas}
              pendentes={dados.financeiro.pendentes}
              vencidas={dados.financeiro.vencidas}
              valorTotal={dados.financeiro.valorTotal}
              totalMensalidades={dados.financeiro.totalMensalidades}
            />

            <GraficoRoscaAssociados
              total={dados.associados.total}
              ativos={dados.associados.ativos}
              inativos={dados.associados.inativos}
            />
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">
            <GraficoParticipacaoOperacional
              associados={dados.associados.total}
              eventos={dados.eventos.total}
              inscricoes={dados.eventos.totalInscricoes}
              reservas={dados.reservas.total}
            />

            <div className="lg:col-span-2 rounded-lg border border-amber-200/90 bg-amber-50/70 p-6 flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="w-5 h-5 rounded-full border border-amber-400 text-amber-600 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                >
                  !
                </span>
                <div>
                  <h2 className="text-sm font-bold text-teal-dark">
                    Conferência de cadastros e aprovações
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Confira documentos, dados cadastrais e situação de novos
                    associados para manter o quadro social atualizado.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end">
                <Link
                  to="/colaborador/aprovacoes"
                  className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-teal-dark transition-colors whitespace-nowrap"
                >
                  Revisar aprovações →
                </Link>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}