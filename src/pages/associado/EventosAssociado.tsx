import { useState } from 'react';
import { listarEventos } from '../../api/eventos';
import { useCarregar } from '../../hooks/useCarregar';
import type { Evento, SituacaoEvento } from '../../tipos/evento';
import { FooterAssociado } from './components/footer/FooterAssocaido';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';

function extrairDiaEMesCurto(dataIso: string): { dia: string; mesAno: string } {
  const parteData = dataIso.slice(0, 10);
  const partes = parteData.split('-');

  if (partes.length === 3) {
    const [ano, mes, dia] = partes;
    return {
      dia: dia.padStart(2, '0'),
      mesAno: `${mes.padStart(2, '0')}/${ano.slice(-2)}`,
    };
  }

  return { dia: '--', mesAno: '--/--' };
}

function formatarHorario(horario: string): string {
  return horario.slice(0, 5);
}

function classeSituacaoEvento(situacao: SituacaoEvento): string {
  switch (situacao) {
    case 'ATIVO':
      return 'text-teal-primary';
    case 'CANCELADO':
      return 'text-rose-600';
    case 'ENCERRADO':
      return 'text-slate-400';
  }
}

export function EventosAssociado() {
  const {
    dados: eventos,
    erro: erroCarregamento,
    carregando,
    recarregar,
  } = useCarregar(listarEventos);

  const [eventoSelecionado, setEventoSelecionado] = useState<Evento | null>(
    null,
  );

  const listaEventos = eventos ?? [];

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Eventos"
          titulo="Eventos"
          subtitulo="Agenda de encontros, formações e assembleias da associação."
        />

        {carregando && (
          <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-7">
            <p className="text-sm text-slate-600">Carregando eventos...</p>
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

        {!carregando && !erroCarregamento && listaEventos.length === 0 && (
          <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-7">
            <p className="text-xs text-slate-500">
              Nenhum evento cadastrado no momento.
            </p>
          </section>
        )}

        {!carregando && !erroCarregamento && listaEventos.length > 0 && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-7">
            {listaEventos.map((evento) => {
              const { dia, mesAno } = extrairDiaEMesCurto(evento.data);
              const horarioFormatado = formatarHorario(evento.horario);

              return (
                <article
                  key={evento.id}
                  className="bg-white rounded-lg border border-slate-200/80 p-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-14 rounded-md bg-teal-primary/10 text-teal-primary flex flex-col items-center justify-center shrink-0">
                      <span className="text-sm font-bold leading-none">
                        {dia}
                      </span>
                      <span className="text-[10px] font-medium mt-1">
                        {mesAno}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span
                        className={`text-[10px] font-semibold tracking-[0.14em] uppercase block ${classeSituacaoEvento(
                          evento.situacao,
                        )}`}
                      >
                        {evento.situacao}
                      </span>
                      <h2 className="text-sm font-bold text-teal-dark truncate mt-0.5">
                        {evento.titulo}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {evento.local} • {horarioFormatado}
                      </p>
                      <span className="text-[11px] font-medium text-teal-primary block mt-1">
                        {evento.capacidadeMaxima !== null
                          ? `Capacidade: ${evento.capacidadeMaxima} vagas`
                          : 'Sem limite de vagas'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEventoSelecionado(evento)}
                    className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-teal-dark transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Detalhes
                  </button>
                </article>
              );
            })}
          </section>
        )}
      </div>

      {eventoSelecionado && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-evento"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span
                  className={`text-[10px] font-semibold tracking-[0.16em] uppercase block ${classeSituacaoEvento(
                    eventoSelecionado.situacao,
                  )}`}
                >
                  {eventoSelecionado.situacao} •{' '}
                  {extrairDiaEMesCurto(eventoSelecionado.data).dia}/
                  {extrairDiaEMesCurto(eventoSelecionado.data).mesAno} às{' '}
                  {formatarHorario(eventoSelecionado.horario)}
                </span>
                <h3
                  id="titulo-modal-evento"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  {eventoSelecionado.titulo}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setEventoSelecionado(null)}
                className="text-xs text-slate-400 hover:text-teal-dark cursor-pointer"
              >
                Fechar ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mt-4">
              {eventoSelecionado.descricao?.trim() ||
                'Sem descrição adicional informada para este evento.'}
            </p>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>{eventoSelecionado.local}</span>
              <span className="font-semibold text-teal-primary">
                {eventoSelecionado.capacidadeMaxima !== null
                  ? `Até ${eventoSelecionado.capacidadeMaxima} participantes`
                  : 'Vagas livres'}
              </span>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setEventoSelecionado(null)}
                className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      <FooterAssociado />
    </div>
  );
}