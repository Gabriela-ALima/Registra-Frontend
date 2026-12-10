import { useState } from 'react';
import { ErroApi } from '../../api/cliente';
import { alterarPresencaEvento, listarEventos } from '../../api/eventos';
import { useCarregar } from '../../hooks/useCarregar';
import {
  extrairDiaEMesCurto,
  formatarHorarioCurto,
  verificarPresencaConfirmada,
  type EventoAssociadoItem,
} from '../../utils/eventos';
import { CardEventoAssociado } from './components/card/CardEventoAssociado';
import { SecaoAssociado } from './components/card/SecaoAssociado';
import { EstadoCarregamentoAssociado } from './components/estado/EstadoCarregamentoAssociado';
import { ModalEventoAssociado } from './components/modal/ModalEventoAssociado';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';

export function EventosAssociado() {
  const {
    dados: eventosCarregados,
    erro: erroCarregamento,
    carregando,
    recarregar,
  } = useCarregar(listarEventos);

  const [presencasLocais, setPresencasLocais] = useState<
    Record<number, boolean>
  >({});
  const [eventoSelecionadoId, setEventoSelecionadoId] = useState<number | null>(
    null,
  );
  const [processandoId, setProcessandoId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    tipo: 'sucesso' | 'erro';
    texto: string;
  } | null>(null);

  const listaEventos: EventoAssociadoItem[] = (
    (eventosCarregados ?? []) as EventoAssociadoItem[]
  ).map((evento) => {
    if (!(evento.id in presencasLocais)) {
      return evento;
    }
    const confirmado = presencasLocais[evento.id];
    return {
      ...evento,
      confirmado,
      presencaConfirmada: confirmado,
      inscrito: confirmado,
    };
  });

  const eventosConfirmados = listaEventos.filter(verificarPresencaConfirmada);
  const eventoSelecionado =
    eventoSelecionadoId !== null
      ? (listaEventos.find((ev) => ev.id === eventoSelecionadoId) ?? null)
      : null;

  function mostrarFeedback(tipo: 'sucesso' | 'erro', texto: string) {
    setFeedback({ tipo, texto });
    window.setTimeout(() => {
      setFeedback((atual) => (atual?.texto === texto ? null : atual));
    }, 3500);
  }

  async function handleAlterarPresenca(
    evento: EventoAssociadoItem,
    acao: 'confirmar' | 'cancelar',
  ) {
    if (evento.situacao !== 'ATIVO') {
      return;
    }

    setProcessandoId(evento.id);
    setFeedback(null);

    try {
      await alterarPresencaEvento(evento.id, acao);
      const confirmadoNovo = acao === 'confirmar';
      setPresencasLocais((anterior) => ({
        ...anterior,
        [evento.id]: confirmadoNovo,
      }));
      mostrarFeedback(
        'sucesso',
        confirmadoNovo
          ? `Presença confirmada em "${evento.titulo}".`
          : `Presença cancelada em "${evento.titulo}".`,
      );
    } catch (excecao) {
      mostrarFeedback(
        'erro',
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : `Não foi possível ${acao === 'confirmar' ? 'confirmar' : 'cancelar'} presença.`,
      );
    } finally {
      setProcessandoId(null);
    }
  }

  const carregadoComSucesso = !carregando && !erroCarregamento;

  return (
    <div className="space-y-5">
      <NavbarAssociado
        breadcrumb="Associação Exemplo / Eventos"
        titulo="Eventos"
        subtitulo="Agenda de encontros, formações e assembleias da associação."
      />

      {feedback && (
        <div
          role="status"
          className={`rounded-md border px-4 py-3 text-xs font-medium ${
            feedback.tipo === 'sucesso'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {feedback.texto}
        </div>
      )}

      <EstadoCarregamentoAssociado
        carregando={carregando}
        erro={erroCarregamento}
        mensagemCarregando="Carregando eventos..."
        onTentarNovamente={recarregar}
      />

      {carregadoComSucesso && listaEventos.length === 0 && (
        <SecaoAssociado className="mt-7">
          <p className="text-xs text-slate-500">
            Nenhum evento cadastrado no momento.
          </p>
        </SecaoAssociado>
      )}

      {carregadoComSucesso && listaEventos.length > 0 && (
        <>
          <SecaoAssociado className="p-5 mt-7">
            <h2 className="text-sm font-bold text-teal-dark">
              Meus eventos confirmados
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {eventosConfirmados.length === 0
                ? 'Você ainda não confirmou presença em nenhum evento.'
                : `${eventosConfirmados.length} ${
                    eventosConfirmados.length === 1
                      ? 'evento confirmado'
                      : 'eventos confirmados'
                  }`}
            </p>

            {eventosConfirmados.length > 0 && (
              <div className="mt-4 divide-y divide-slate-100">
                {eventosConfirmados.map((evento) => {
                  const { dia, mesAno } = extrairDiaEMesCurto(evento.data);
                  const estaProcessando = processandoId === evento.id;

                  return (
                    <div
                      key={evento.id}
                      className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5">
                            Confirmado
                          </span>
                          <span className="text-xs font-semibold text-teal-dark truncate">
                            {evento.titulo}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {dia}/{mesAno} às {formatarHorarioCurto(evento.horario)}{' '}
                          • {evento.local}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEventoSelecionadoId(evento.id)}
                          className="px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-teal-dark transition-colors cursor-pointer"
                        >
                          Detalhes
                        </button>

                        {evento.situacao === 'ATIVO' && (
                          <button
                            type="button"
                            disabled={estaProcessando}
                            onClick={() =>
                              handleAlterarPresenca(evento, 'cancelar')
                            }
                            className="px-3 py-1.5 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
                          >
                            {estaProcessando
                              ? 'Cancelando...'
                              : 'Cancelar presença'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SecaoAssociado>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6">
            {listaEventos.map((evento) => (
              <CardEventoAssociado
                key={evento.id}
                evento={evento}
                processando={processandoId === evento.id}
                onAlterarPresenca={handleAlterarPresenca}
                onDetalhes={setEventoSelecionadoId}
              />
            ))}
          </section>
        </>
      )}

      {eventoSelecionado && (
        <ModalEventoAssociado
          evento={eventoSelecionado}
          processando={processandoId === eventoSelecionado.id}
          onAlterarPresenca={handleAlterarPresenca}
          onFechar={() => setEventoSelecionadoId(null)}
        />
      )}
    </div>
  );
}