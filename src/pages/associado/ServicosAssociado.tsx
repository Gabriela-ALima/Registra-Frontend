import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';
import { FooterAssociado } from './components/footer/FooterAssocaido';

export interface EspacoServico {
  id: string;
  sigla: string;
  categoria: string;
  nome: string;
  descricao: string;
  capacidade: string;
  valorFormatado: string;
  horariosDisponiveis: string[];
  infraestrutura: string;
  regrasUso: string;
}

const ESPACOS_MOCK: EspacoServico[] = [
  {
    id: 'quadra-poliesportiva',
    sigla: 'Q',
    categoria: 'QUADRA',
    nome: 'Quadra poliesportiva',
    descricao: 'Espaço coberto para jogos, treinos e atividades em grupo.',
    capacidade: '24 pessoas',
    valorFormatado: 'R$ 45,00',
    horariosDisponiveis: ['08:00', '10:00', '14:00', '16:00', '18:00', '20:00'],
    infraestrutura: 'Iluminação, vestiários, arquibancada e rede',
    regrasUso:
      'Uso obrigatório de calçado adequado. Não é permitido consumir alimentos.',
  },
  {
    id: 'quiosque-churrasqueira',
    sigla: 'C',
    categoria: 'CHURRASQUEIRA',
    nome: 'Quiosque com churrasqueira',
    descricao: 'Quiosque externo para confraternizações de associados.',
    capacidade: '30 pessoas',
    valorFormatado: 'R$ 90,00',
    horariosDisponiveis: ['10:00', '14:00', '18:00'],
    infraestrutura: 'Churrasqueira, pia, mesas, cadeiras e geladeira',
    regrasUso: 'Limpeza obrigatória após o uso. Som ambiente até 22h.',
  },
];

export function ServicosAssociado() {
  const navigate = useNavigate();
  const [espacoDetalhes, setEspacoDetalhes] = useState<EspacoServico | null>(
    null
  );

  function irParaReservas(espaco: EspacoServico) {
    setEspacoDetalhes(null);
    navigate('/associado/reservas', {
      state: { espacoSelecionadoId: espaco.id, espacoNome: espaco.nome },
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

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-7">
          {ESPACOS_MOCK.map((espaco) => (
            <article
              key={espaco.id}
              className="bg-white rounded-lg border border-slate-200/80 p-6 flex flex-col justify-between"
            >
              <div>
                {/* Banner com sigla */}
                <div className="h-44 rounded-md bg-teal-dark text-white flex items-center justify-center text-3xl font-bold tracking-wide">
                  {espaco.sigla}
                </div>

                <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block mt-5">
                  {espaco.categoria}
                </span>

                <h2 className="text-lg font-bold text-teal-dark mt-1">
                  {espaco.nome}
                </h2>

                <p className="text-xs text-slate-500 mt-1.5">
                  {espaco.descricao}
                </p>

                <div className="flex items-center gap-8 mt-4 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">
                      Capacidade
                    </span>
                    <strong className="font-semibold text-teal-dark">
                      {espaco.capacidade}
                    </strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block">
                      Valor
                    </span>
                    <strong className="font-semibold text-teal-dark">
                      {espaco.valorFormatado}
                    </strong>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-[11px] text-slate-500">
                  <p>
                    <strong className="font-semibold text-slate-600">
                      Infraestrutura:{' '}
                    </strong>
                    {espaco.infraestrutura}
                  </p>
                  <p>
                    <strong className="font-semibold text-slate-600">
                      Regras:{' '}
                    </strong>
                    {espaco.regrasUso}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 mt-6">
                <button
                  type="button"
                  onClick={() => setEspacoDetalhes(espaco)}
                  className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-teal-dark transition-colors cursor-pointer"
                >
                  Ver detalhes
                </button>

                <button
                  type="button"
                  onClick={() => irParaReservas(espaco)}
                  className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Reservar
                </button>
              </div>
            </article>
          ))}
        </section>
      </div>

      {espacoDetalhes && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-espaco"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Registra+ / Ação
                </span>
                <h3
                  id="titulo-modal-espaco"
                  className="text-xl font-bold text-teal-dark mt-1"
                >
                  {espacoDetalhes.nome}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setEspacoDetalhes(null)}
                aria-label="Fechar modal"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block">
                  {espacoDetalhes.categoria}
                </span>
                <p className="text-slate-600 mt-1.5">
                  {espacoDetalhes.descricao}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block">
                  Horários disponíveis
                </span>
                <p className="text-slate-700 font-medium mt-1.5">
                  {espacoDetalhes.horariosDisponiveis.join(' • ')}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block">
                  Infraestrutura
                </span>
                <p className="text-slate-600 mt-1.5">
                  {espacoDetalhes.infraestrutura}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block">
                  Regras de uso
                </span>
                <p className="text-slate-600 mt-1.5">
                  {espacoDetalhes.regrasUso}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => irParaReservas(espacoDetalhes)}
                className="px-5 py-2.5 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Reservar este espaço
              </button>
            </div>
          </div>
        </div>
      )}

      <FooterAssociado />
    </div>
  );
}