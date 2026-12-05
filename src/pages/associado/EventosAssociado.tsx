import { useState } from 'react';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';
import { FooterAssociado } from './components/footer/FooterAssocaido';

interface EventoAssociacao {
  id: string;
  dia: string;
  mesAno: string;
  titulo: string;
  local: string;
  inscricoesConfirmadas: number;
}

const EVENTOS_MOCK: EventoAssociacao[] = [
  {
    id: '1',
    dia: '08',
    mesAno: '11/26',
    titulo: 'Encontro de integração',
    local: 'Centro Comunitário',
    inscricoesConfirmadas: 84,
  },
  {
    id: '2',
    dia: '19',
    mesAno: '11/26',
    titulo: 'Oficina de projetos sociais',
    local: 'Auditório da associação',
    inscricoesConfirmadas: 42,
  },
  {
    id: '3',
    dia: '02',
    mesAno: '12/26',
    titulo: 'Assembleia geral',
    local: 'Sede da associação',
    inscricoesConfirmadas: 116,
  },
];

export function EventosAssociado() {
  const [eventos, setEventos] = useState<EventoAssociacao[]>(EVENTOS_MOCK);
  const [idsInscritos, setIdsInscritos] = useState<string[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  function handleInscrever(evento: EventoAssociacao) {
    if (idsInscritos.includes(evento.id)) return;

    setIdsInscritos((anterior) => [...anterior, evento.id]);
    setEventos((anterior) =>
      anterior.map((item) =>
        item.id === evento.id
          ? { ...item, inscricoesConfirmadas: item.inscricoesConfirmadas + 1 }
          : item
      )
    );

    mostrarPopup(`Inscrição realizada em "${evento.titulo}".`);
  }

  function handleCancelarInscricao(eventoId: string) {
    const eventoAlvo = eventos.find((item) => item.id === eventoId);
    setIdsInscritos((anterior) => anterior.filter((id) => id !== eventoId));
    setEventos((anterior) =>
      anterior.map((item) =>
        item.id === eventoId
          ? {
              ...item,
              inscricoesConfirmadas: Math.max(0, item.inscricoesConfirmadas - 1),
            }
          : item
      )
    );

    if (eventoAlvo) {
      mostrarPopup(`Inscrição cancelada em "${eventoAlvo.titulo}".`);
    }
  }

  const eventosInscritos = eventos.filter((item) =>
    idsInscritos.includes(item.id)
  );

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Eventos"
          titulo="Eventos"
          subtitulo="Agenda de encontros, formações e assembleias da associação."
          acao={
            <button
              type="button"
              onClick={() => setModalAberto(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-teal-dark transition-colors cursor-pointer"
            >
              <span>Minhas inscrições</span>
              <span className="px-1.5 py-0.5 rounded bg-teal-primary/10 text-teal-primary text-[11px] font-semibold">
                {eventosInscritos.length}
              </span>
            </button>
          }
        />

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-7">
          {eventos.map((evento) => {
            const estaInscrito = idsInscritos.includes(evento.id);

            return (
              <article
                key={evento.id}
                className="bg-white rounded-lg border border-slate-200/80 p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-14 rounded-md bg-teal-primary/10 text-teal-primary flex flex-col items-center justify-center shrink-0">
                    <span className="text-sm font-bold leading-none">
                      {evento.dia}
                    </span>
                    <span className="text-[10px] font-medium mt-1">
                      {evento.mesAno}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400 block">
                      Evento publicado
                    </span>
                    <h2 className="text-sm font-bold text-teal-dark truncate mt-0.5">
                      {evento.titulo}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {evento.local}
                    </p>
                    <span className="text-[11px] font-medium text-teal-primary block mt-1">
                      {evento.inscricoesConfirmadas} inscrições confirmadas
                    </span>
                  </div>
                </div>

                {estaInscrito ? (
                  <span className="px-3.5 py-2 rounded-md bg-slate-50 border border-slate-200 text-xs font-medium text-teal-primary whitespace-nowrap shrink-0">
                    Inscrito
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleInscrever(evento)}
                    className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-teal-dark transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Inscrever-se
                  </button>
                )}
              </article>
            );
          })}
        </section>
      </div>

      {modalAberto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-inscricoes"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Associação Exemplo / Eventos
                </span>
                <h3
                  id="titulo-modal-inscricoes"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  Minhas inscrições
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className="text-xs text-slate-400 hover:text-teal-dark cursor-pointer"
              >
                Fechar ✕
              </button>
            </div>

            {eventosInscritos.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                Você ainda não possui inscrições ativas em eventos.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {eventosInscritos.map((evento) => (
                  <div
                    key={evento.id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-teal-dark truncate">
                        {evento.titulo}
                      </p>
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        {evento.dia}/{evento.mesAno} • {evento.local}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCancelarInscricao(evento.id)}
                      className="px-3 py-1.5 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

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