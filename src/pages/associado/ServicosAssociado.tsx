import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listarServicos } from '../../api/servicos';
import { useCarregar } from '../../hooks/useCarregar';
import type { Servico } from '../../tipos/servico';
import { FooterAssociado } from './components/footer/FooterAssocaido';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';

function obterSigla(nome: string): string {
  const limpo = nome.trim();
  return limpo ? limpo.charAt(0).toUpperCase() : 'S';
}

export function ServicosAssociado() {
  const navigate = useNavigate();
  const {
    dados: servicos,
    erro: erroCarregamento,
    carregando,
    recarregar,
  } = useCarregar(listarServicos);

  const [servicoDetalhes, setServicoDetalhes] = useState<Servico | null>(null);

  const servicosAtivos = (servicos ?? []).filter((item) => item.ativo);

  function irParaReservas(servico: Servico) {
    setServicoDetalhes(null);
    navigate('/associado/reservas', {
      state: {
        servicoId: servico.id,
        servicoNome: servico.nome,
        espacoSelecionadoId: servico.id,
        espacoNome: servico.nome,
      },
    });
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Serviços"
          titulo="Espaços e serviços"
          subtitulo="Quadras, salões, churrasqueiras e estruturas disponíveis aos associados."
        />

        {carregando && (
          <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-7">
            <p className="text-sm text-slate-600">Carregando serviços...</p>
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

        {!carregando && !erroCarregamento && servicosAtivos.length === 0 && (
          <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-7">
            <p className="text-xs text-slate-500">
              Nenhum serviço disponível no momento.
            </p>
          </section>
        )}

        {!carregando && !erroCarregamento && servicosAtivos.length > 0 && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-7">
            {servicosAtivos.map((servico) => (
              <article
                key={servico.id}
                className="bg-white rounded-lg border border-slate-200/80 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="h-44 rounded-md bg-teal-dark text-white flex items-center justify-center text-3xl font-bold tracking-wide">
                    {obterSigla(servico.nome)}
                  </div>

                  <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block mt-5">
                    Serviço disponível
                  </span>

                  <h2 className="text-lg font-bold text-teal-dark mt-1">
                    {servico.nome}
                  </h2>

                  <p className="text-xs text-slate-500 mt-1.5">
                    {servico.descricao?.trim() ||
                      'Sem descrição informada para este serviço.'}
                  </p>

                  <div className="flex items-center gap-8 mt-4 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block">
                        Capacidade
                      </span>
                      <strong className="font-semibold text-teal-dark">
                        {servico.capacidade !== null
                          ? `${servico.capacidade} pessoas`
                          : 'Não informada'}
                      </strong>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 block">
                        Local
                      </span>
                      <strong className="font-semibold text-teal-dark">
                        {servico.local?.trim() || 'Não informado'}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 mt-6">
                  <button
                    type="button"
                    onClick={() => setServicoDetalhes(servico)}
                    className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-teal-dark transition-colors cursor-pointer"
                  >
                    Ver detalhes
                  </button>

                  <button
                    type="button"
                    onClick={() => irParaReservas(servico)}
                    className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Reservar
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>

      {servicoDetalhes && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-servico"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Registra+ / Detalhes do serviço
                </span>
                <h3
                  id="titulo-modal-servico"
                  className="text-xl font-bold text-teal-dark mt-1"
                >
                  {servicoDetalhes.nome}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setServicoDetalhes(null)}
                aria-label="Fechar modal"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block">
                  Descrição
                </span>
                <p className="text-slate-600 mt-1.5">
                  {servicoDetalhes.descricao?.trim() ||
                    'Sem descrição adicional informada.'}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block">
                  Local
                </span>
                <p className="text-slate-700 font-medium mt-1.5">
                  {servicoDetalhes.local?.trim() || 'Não informado'}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block">
                  Capacidade
                </span>
                <p className="text-slate-600 mt-1.5">
                  {servicoDetalhes.capacidade !== null
                    ? `${servicoDetalhes.capacidade} pessoas`
                    : 'Não informada'}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => irParaReservas(servicoDetalhes)}
                className="px-5 py-2.5 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Reservar este serviço
              </button>
            </div>
          </div>
        </div>
      )}

      <FooterAssociado />
    </div>
  );
}