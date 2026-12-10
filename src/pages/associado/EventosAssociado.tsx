import { useState } from 'react';
import { listarEventos } from '../../api/eventos';
import { ErroApi, requisitar } from '../../api/cliente';
import { useCarregar } from '../../hooks/useCarregar';
import type { Evento, SituacaoEvento } from '../../tipos/evento';
import { FooterAssociado } from './components/footer/FooterAssocaido';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';

interface EventoAssociadoItem extends Evento {
  confirmado?: boolean;
  presencaConfirmada?: boolean;
  inscrito?: boolean;
  totalConfirmados?: number;
}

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

function verificarPresencaConfirmada(evento: EventoAssociadoItem): boolean {
  return Boolean(
    evento.confirmado || evento.presencaConfirmada || evento.inscrito,
  );
}

async function chamarEndpointPresenca(
  eventoId: number,
  acao: 'confirmar' | 'cancelar',
): Promise<void> {
  const rotasConfirmar: Array<{
    caminho: string;
    metodo: 'POST' | 'PATCH';
  }> = [
    { caminho: `/eventos/${eventoId}/confirmar-presenca`, metodo: 'POST' },
    { caminho: `/eventos/${eventoId}/confirmar-presenca`, metodo: 'PATCH' },
    { caminho: `/eventos/${eventoId}/presenca`, metodo: 'POST' },
    { caminho: `/eventos/${eventoId}/inscrever`, metodo: 'POST' },
  ];

  const rotasCancelar: Array<{
    caminho: string;
    metodo: 'DELETE' | 'POST' | 'PATCH';
  }> = [
    { caminho: `/eventos/${eventoId}/cancelar-presenca`, metodo: 'POST' },
    { caminho: `/eventos/${eventoId}/cancelar-presenca`, metodo: 'PATCH' },
    { caminho: `/eventos/${eventoId}/presenca`, metodo: 'DELETE' },
    { caminho: `/eventos/${eventoId}/inscrever`, metodo: 'DELETE' },
  ];

  const candidatos = acao === 'confirmar' ? rotasConfirmar : rotasCancelar;
  let ultimoErro: unknown = null;

  for (const rota of candidatos) {
    try {
      await requisitar<unknown>(rota.caminho, { metodo: rota.metodo });
      return;
    } catch (excecao) {
      ultimoErro = excecao;
      if (
        excecao instanceof ErroApi &&
        (excecao.status === 404 || excecao.status === 405)
      ) {
        continue;
      }
      throw excecao;
    }
  }

  throw ultimoErro ?? new ErroApi(400, ['Não foi possível atualizar a presença.']);
}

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
  const [mensagemFeedback, setMensagemFeedback] = useState<{
    tipo: 'sucesso' | 'erro';
    texto: string;
  } | null>(null);

  const listaEventos: EventoAssociadoItem[] = (
    (eventosCarregados ?? []) as EventoAssociadoItem[]
  ).map((evento) => {
    if (evento.id in presencasLocais) {
      const confirmado = presencasLocais[evento.id];
      return {
        ...evento,
        confirmado,
        presencaConfirmada: confirmado,
        inscrito: confirmado,
      };
    }
    return evento;
  });

  const eventosConfirmados = listaEventos.filter((evento) =>
    verificarPresencaConfirmada(evento),
  );

  function exibirFeedback(tipo: 'sucesso' | 'erro', texto: string) {
    setMensagemFeedback({ tipo, texto });
    window.setTimeout(() => {
      setMensagemFeedback((atual) => (atual?.texto === texto ? null : atual));
    }, 3500);
  }

  async function handleAlterarPresenca(
    evento: EventoAssociadoItem,
    acao: 'confirmar' | 'cancelar',
  ) {
    if (evento.situacao !== 'ATIVO') return;

    setProcessandoId(evento.id);
    setMensagemFeedback(null);

    try {
      await chamarEndpointPresenca(evento.id, acao);
      const confirmadoNovo = acao === 'confirmar';

      setPresencasLocais((anterior) => ({
        ...anterior,
        [evento.id]: confirmadoNovo,
      }));

      exibirFeedback(
        'sucesso',
        confirmadoNovo
          ? `Presença confirmada em "${evento.titulo}".`
          : `Presença cancelada em "${evento.titulo}".`,
      );
    } catch (excecao) {
      exibirFeedback(
        'erro',
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : acao === 'confirmar'
            ? 'Não foi possível confirmar presença.'
            : 'Não foi possível cancelar presença.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  const eventoSelecionado =
    eventoSelecionadoId !== null
      ? (listaEventos.find((ev) => ev.id === eventoSelecionadoId) ?? null)
      : null;

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Eventos"
          titulo="Eventos"
          subtitulo="Agenda de encontros, formações e assembleias da associação."
        />

        {mensagemFeedback && (
          <div
            role="status"
            className={`mt-5 rounded-md border px-4 py-3 text-xs font-medium ${
              mensagemFeedback.tipo === 'sucesso'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {mensagemFeedback.texto}
          </div>
        )}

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
          <>
            <section className="bg-white rounded-lg border border-slate-200/80 p-5 mt-7">
              <div className="flex items-center justify-between gap-3">
                <div>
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
                </div>
              </div>

              {eventosConfirmados.length > 0 && (
                <div className="mt-4 divide-y divide-slate-100">
                  {eventosConfirmados.map((evento) => {
                    const { dia, mesAno } = extrairDiaEMesCurto(evento.data);
                    const horarioFormatado = formatarHorario(evento.horario);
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
                            {dia}/{mesAno} às {horarioFormatado} • {evento.local}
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
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6">
              {listaEventos.map((evento) => {
                const { dia, mesAno } = extrairDiaEMesCurto(evento.data);
                const horarioFormatado = formatarHorario(evento.horario);
                const confirmado = verificarPresencaConfirmada(evento);
                const estaProcessando = processandoId === evento.id;
                const podeAlterar = evento.situacao === 'ATIVO';

                return (
                  <article
                    key={evento.id}
                    className="bg-white rounded-lg border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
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
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[10px] font-semibold tracking-[0.14em] uppercase ${classeSituacaoEvento(
                              evento.situacao,
                            )}`}
                          >
                            {evento.situacao}
                          </span>

                          {confirmado && (
                            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5">
                              Presença confirmada
                            </span>
                          )}
                        </div>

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

                    <div className="flex items-center gap-2 shrink-0">
                      {podeAlterar &&
                        (confirmado ? (
                          <button
                            type="button"
                            disabled={estaProcessando}
                            onClick={() =>
                              handleAlterarPresenca(evento, 'cancelar')
                            }
                            className="px-3.5 py-2 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-xs font-semibold text-rose-700 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {estaProcessando
                              ? 'Cancelando...'
                              : 'Cancelar presença'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={estaProcessando}
                            onClick={() =>
                              handleAlterarPresenca(evento, 'confirmar')
                            }
                            className="px-3.5 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-50 text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {estaProcessando
                              ? 'Confirmando...'
                              : 'Confirmar presença'}
                          </button>
                        ))}

                      <button
                        type="button"
                        onClick={() => setEventoSelecionadoId(evento.id)}
                        className="px-3.5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-teal-dark transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Detalhes
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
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
                onClick={() => setEventoSelecionadoId(null)}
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

            <div className="mt-5 flex items-center justify-end gap-2.5">
              {eventoSelecionado.situacao === 'ATIVO' &&
                (verificarPresencaConfirmada(eventoSelecionado) ? (
                  <button
                    type="button"
                    disabled={processandoId === eventoSelecionado.id}
                    onClick={() =>
                      handleAlterarPresenca(eventoSelecionado, 'cancelar')
                    }
                    className="px-4 py-2 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
                  >
                    {processandoId === eventoSelecionado.id
                      ? 'Cancelando...'
                      : 'Cancelar presença'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={processandoId === eventoSelecionado.id}
                    onClick={() =>
                      handleAlterarPresenca(eventoSelecionado, 'confirmar')
                    }
                    className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-50 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    {processandoId === eventoSelecionado.id
                      ? 'Confirmando...'
                      : 'Confirmar presença'}
                  </button>
                ))}

              <button
                type="button"
                onClick={() => setEventoSelecionadoId(null)}
                className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-teal-dark transition-colors cursor-pointer"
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