import { Link, useNavigate } from 'react-router-dom';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { CardResumoAssociado } from '../associado/components/card/CardResumoAssociado';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';
import { buscarIndicadores } from '../../api/dashboard';
import { useCarregar } from '../../hooks/useCarregar';

interface BarraFinanceira {
  rotulo: string;
  quantidade: number;
  corBarra: string;
  corBadge: string;
}

interface ItemAtividade {
  rotulo: string;
  valor: number;
  cor: string;
}

function plural(quantidade: number, singular: string, pluralTexto: string) {
  return `${quantidade} ${quantidade === 1 ? singular : pluralTexto}`;
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function GraficoRoscaAssociados({
  total,
  ativos,
  inativos,
}: {
  total: number;
  ativos: number;
  inativos: number;
}) {
  const raio = 46;
  const circunferencia = 2 * Math.PI * raio;
  const percentualAtivos = total > 0 ? Math.round((ativos / total) * 100) : 0;
  const percentualInativos = total > 0 ? Math.max(0, 100 - percentualAtivos) : 0;
  const tracoAtivos = total > 0 ? (ativos / total) * circunferencia : 0;

  return (
    <div className="bg-white rounded-lg border border-slate-200/80 p-6 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-teal-dark">
            Situação dos associados
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Proporção de vínculos ativos
          </p>
        </div>

        <Link
          to="/colaborador/associados"
          className="text-[11px] font-semibold text-teal-primary hover:underline whitespace-nowrap"
        >
          Ver todos →
        </Link>
      </div>

      <div className="my-5 flex items-center justify-center">
        <div className="relative w-32 h-32 flex items-center justify-center">
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full -rotate-90"
            role="img"
            aria-label={`Gráfico de associados: ${percentualAtivos}% ativos`}
          >
            <circle
              cx="60"
              cy="60"
              r={raio}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="12"
            />
            <circle
              cx="60"
              cy="60"
              r={raio}
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${tracoAtivos} ${circunferencia}`}
              className="text-teal-primary transition-all duration-500"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-lg font-bold text-teal-dark leading-none">
              {percentualAtivos}%
            </span>
            <span className="text-[10px] text-slate-400 mt-1">ativos</span>
          </div>
        </div>
      </div>

      <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-primary inline-block" />
            Ativos
          </span>
          <span className="font-semibold text-teal-dark">
            {ativos} ({percentualAtivos}%)
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-200 inline-block" />
            Inativos / outros
          </span>
          <span className="font-semibold text-slate-600">
            {inativos} ({percentualInativos}%)
          </span>
        </div>
      </div>
    </div>
  );
}

function GraficoBarrasFinanceiro({
  pagas,
  pendentes,
  vencidas,
  valorTotal,
  totalMensalidades,
}: {
  pagas: number;
  pendentes: number;
  vencidas: number;
  valorTotal: number;
  totalMensalidades: number;
}) {
  const barras: BarraFinanceira[] = [
    {
      rotulo: 'Pagas',
      quantidade: pagas,
      corBarra: 'bg-teal-primary',
      corBadge: 'text-teal-primary',
    },
    {
      rotulo: 'Pendentes',
      quantidade: pendentes,
      corBarra: 'bg-amber-400',
      corBadge: 'text-amber-600',
    },
    {
      rotulo: 'Vencidas',
      quantidade: vencidas,
      corBarra: 'bg-rose-500',
      corBadge: 'text-rose-600',
    },
  ];

  const maiorValor = Math.max(...barras.map((b) => b.quantidade), 1);

  return (
    <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200/80 p-6 flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-teal-dark">
            Saúde financeira das mensalidades
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Volume total registrado: {formatarMoeda(valorTotal)} •{' '}
            {plural(totalMensalidades, 'cobrança', 'cobranças')}
          </p>
        </div>

        <Link
          to="/colaborador/pagamentos"
          className="text-[11px] font-semibold text-teal-primary hover:underline whitespace-nowrap"
        >
          Ver pagamentos →
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-6 items-end h-44 mt-8 pt-4 border-b border-slate-100 pb-3">
        {barras.map((barra) => {
          const alturaPct =
            barra.quantidade > 0
              ? Math.max(12, Math.round((barra.quantidade / maiorValor) * 100))
              : 4;
          const participacaoPct =
            totalMensalidades > 0
              ? Math.round((barra.quantidade / totalMensalidades) * 100)
              : 0;

          return (
            <div
              key={barra.rotulo}
              className="flex flex-col items-center h-full justify-end gap-2"
            >
              <div className="text-center leading-tight">
                <span className={`text-xs font-bold block ${barra.corBadge}`}>
                  {barra.quantidade}
                </span>
                <span className="text-[10px] text-slate-400">
                  {participacaoPct}%
                </span>
              </div>

              <div className="w-full max-w-[76px] flex-1 flex items-end">
                <div
                  style={{ height: `${alturaPct}%` }}
                  className={`w-full rounded-t-md transition-all duration-500 ${
                    barra.quantidade > 0 ? barra.corBarra : 'bg-slate-200'
                  }`}
                />
              </div>

              <span className="text-[11px] font-medium text-slate-600">
                {barra.rotulo}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function GraficoParticipacaoOperacional({
  associados,
  eventos,
  inscricoes,
  reservas,
}: {
  associados: number;
  eventos: number;
  inscricoes: number;
  reservas: number;
}) {
  const itens: ItemAtividade[] = [
    { rotulo: 'Associados', valor: associados, cor: 'bg-teal-dark' },
    { rotulo: 'Eventos', valor: eventos, cor: 'bg-teal-primary' },
    { rotulo: 'Inscrições', valor: inscricoes, cor: 'bg-emerald-500' },
    { rotulo: 'Reservas', valor: reservas, cor: 'bg-sky-500' },
  ];

  const maior = Math.max(...itens.map((i) => i.valor), 1);

  return (
    <div className="bg-white rounded-lg border border-slate-200/80 p-6">
      <div className="flex items-start justify-between gap-2 mb-5">
        <div>
          <h2 className="text-sm font-bold text-teal-dark">
            Movimentação da associação
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Comparativo geral de registros
          </p>
        </div>

        <Link
          to="/colaborador/eventos"
          className="text-[11px] font-semibold text-teal-primary hover:underline whitespace-nowrap"
        >
          Agenda →
        </Link>
      </div>

      <div className="space-y-4">
        {itens.map((item) => {
          const larguraPct =
            item.valor > 0 ? Math.max(8, Math.round((item.valor / maior) * 100)) : 0;

          return (
            <div key={item.rotulo}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-700">{item.rotulo}</span>
                <span className="font-bold text-teal-dark">{item.valor}</span>
              </div>

              <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  style={{ width: `${larguraPct}%` }}
                  className={`h-full rounded-full transition-all duration-500 ${item.cor}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function VisaoGeralColaborador() {
  const navigate = useNavigate();
  const { dados, erro, carregando, recarregar } =
    useCarregar(buscarIndicadores);

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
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

        {carregando && (
          <p className="mt-7 text-xs text-slate-500">
            Carregando indicadores...
          </p>
        )}

        {erro && (
          <div
            role="alert"
            className="mt-7 flex items-center justify-between gap-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
          >
            <span>{erro}</span>
            <button
              type="button"
              onClick={recarregar}
              className="font-semibold underline cursor-pointer"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {dados && (
          <>
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">
              <CardResumoAssociado
                rotulo="Associados cadastrados"
                valor={dados.associados.total}
                detalhe={plural(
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
                detalhe={`${plural(dados.eventos.totalInscricoes, 'inscrição', 'inscrições')} • ${plural(dados.reservas.total, 'reserva', 'reservas')}`}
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

      <FooterAssociado />
    </div>
  );
}