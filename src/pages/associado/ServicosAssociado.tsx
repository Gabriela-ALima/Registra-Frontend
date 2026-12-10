import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listarServicos } from '../../api/servicos';
import { useCarregar } from '../../hooks/useCarregar';
import type { Servico } from '../../tipos/servico';
import { SecaoAssociado } from './components/card/SecaoAssociado';
import { EstadoCarregamentoAssociado } from './components/estado/EstadoCarregamentoAssociado';
import { ModalServicoAssociado } from './components/modal/ModalServicoAssociado';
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
  const carregadoComSucesso = !carregando && !erroCarregamento;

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
    <div className="space-y-5">
      <NavbarAssociado
        breadcrumb="Associação Exemplo / Serviços"
        titulo="Espaços e serviços"
        subtitulo="Quadras, salões, churrasqueiras e estruturas disponíveis aos associados."
      />

      <EstadoCarregamentoAssociado
        carregando={carregando}
        erro={erroCarregamento}
        mensagemCarregando="Carregando serviços..."
        onTentarNovamente={recarregar}
      />

      {carregadoComSucesso && servicosAtivos.length === 0 && (
        <SecaoAssociado className="mt-7">
          <p className="text-xs text-slate-500">
            Nenhum serviço disponível no momento.
          </p>
        </SecaoAssociado>
      )}

      {carregadoComSucesso && servicosAtivos.length > 0 && (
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

      {servicoDetalhes && (
        <ModalServicoAssociado
          servico={servicoDetalhes}
          onFechar={() => setServicoDetalhes(null)}
          onReservar={irParaReservas}
        />
      )}
    </div>
  );
}