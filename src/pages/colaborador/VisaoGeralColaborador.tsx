import { Link, useNavigate } from 'react-router-dom';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { CardResumoAssociado } from '../associado/components/card/CardResumoAssociado';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';

interface MesCrescimento {
  mes: string;
  quantidade: number;
  destaque?: boolean;
}

const DADOS_CRESCIMENTO: MesCrescimento[] = [
  { mes: 'MAI', quantidade: 3 },
  { mes: 'JUN', quantidade: 4 },
  { mes: 'JUL', quantidade: 3.5 },
  { mes: 'AGO', quantidade: 5.5 },
  { mes: 'SET', quantidade: 4.5 },
  { mes: 'OUT', quantidade: 6.5, destaque: true },
];

export function VisaoGeralColaborador() {
  const navigate = useNavigate();
  const maximoBarras = Math.max(...DADOS_CRESCIMENTO.map((d) => d.quantidade));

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

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">
          <CardResumoAssociado
            rotulo="Associados cadastrados"
            valor={5}
            detalhe="2 vínculos ativos"
          />

          <CardResumoAssociado
            rotulo="Aguardando aprovação"
            valor={2}
            detalhe="Cadastros para revisar"
          />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">
          {/* Crescimento do quadro social */}
          <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200/80 p-6 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-teal-dark">
                  Crescimento do quadro social
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Novos vínculos nos últimos 6 meses
                </p>
              </div>

              <Link
                to="/colaborador/associados"
                className="text-[11px] font-semibold text-teal-primary hover:underline whitespace-nowrap"
              >
                Ver associados →
              </Link>
            </div>

            <div className="grid grid-cols-6 gap-3 items-end h-44 mt-8 pt-4">
              {DADOS_CRESCIMENTO.map((item) => {
                const alturaPercentual = Math.round(
                  (item.quantidade / maximoBarras) * 100
                );

                return (
                  <div
                    key={item.mes}
                    className="flex flex-col items-center h-full justify-end gap-2.5"
                  >
                    <div
                      style={{ height: `${alturaPercentual}%` }}
                      className={`w-full rounded-t-md transition-all ${
                        item.destaque ? 'bg-teal-primary' : 'bg-teal-primary/55'
                      }`}
                    />
                    <span className="text-[10px] font-medium text-slate-400">
                      {item.mes}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200/80 p-6">
            <h2 className="text-sm font-bold text-teal-dark">
              Atividade recente
            </h2>

            <div className="mt-5 divide-y divide-slate-100">
              <div className="pb-4">
                <p className="text-xs font-medium text-teal-dark">
                  Novo cadastro recebido
                </p>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  Ana Martins • hoje, 09h24
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Banner de alerta para análise */}
        <section className="mt-5 rounded-lg border border-amber-200/90 bg-amber-50/70 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="w-5 h-5 rounded-full border border-amber-400 text-amber-600 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5"
            >
              !
            </span>
            <div>
              <p className="text-xs font-semibold text-teal-dark">
                2 cadastros aguardam sua análise
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Confira documentos e dados antes de aprovar os novos vínculos.
              </p>
            </div>
          </div>

          <Link
            to="/colaborador/aprovacoes"
            className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-teal-dark transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Revisar agora
          </Link>
        </section>
      </div>

      <FooterAssociado />
    </div>
  );
}