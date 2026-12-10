import { Link } from 'react-router-dom';
import {
  formatarMoedaBrl,
  formatarPlural,
} from '../../../../utils/formatadores';

interface GraficoRoscaAssociadosProps {
  total: number;
  ativos: number;
  inativos: number;
}

export function GraficoRoscaAssociados({
  total,
  ativos,
  inativos,
}: GraficoRoscaAssociadosProps) {
  const raio = 46;
  const circunferencia = 2 * Math.PI * raio;
  const percentualAtivos = total > 0 ? Math.round((ativos / total) * 100) : 0;
  const percentualInativos =
    total > 0 ? Math.max(0, 100 - percentualAtivos) : 0;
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

interface GraficoBarrasFinanceiroProps {
  pagas: number;
  pendentes: number;
  vencidas: number;
  valorTotal: number;
  totalMensalidades: number;
}

export function GraficoBarrasFinanceiro({
  pagas,
  pendentes,
  vencidas,
  valorTotal,
  totalMensalidades,
}: GraficoBarrasFinanceiroProps) {
  const barras = [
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
            Volume total registrado: {formatarMoedaBrl(valorTotal)} •{' '}
            {formatarPlural(totalMensalidades, 'cobrança', 'cobranças')}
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

interface GraficoParticipacaoOperacionalProps {
  associados: number;
  eventos: number;
  inscricoes: number;
  reservas: number;
}

export function GraficoParticipacaoOperacional({
  associados,
  eventos,
  inscricoes,
  reservas,
}: GraficoParticipacaoOperacionalProps) {
  const itens = [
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
            item.valor > 0
              ? Math.max(8, Math.round((item.valor / maior) * 100))
              : 0;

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