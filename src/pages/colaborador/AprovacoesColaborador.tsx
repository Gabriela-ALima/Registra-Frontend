import { useCallback, useEffect, useMemo, useState } from 'react';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';
import { ErroApi, requisitar } from '../../api/cliente';

type SituacaoCadastro = 'PENDENTE' | 'EM_ANALISE' | 'ATIVO' | 'INATIVO';

interface AssociadoAnalise {
  id: number;
  nomeCompleto: string;
  cpf: string;
  email: string;
  telefone: string | null;
  situacao: SituacaoCadastro;
  motivoPendencia: string | null;
  cadastroConcluido: boolean;
  createdAt: string;
}

function obterIniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'AS';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

function mascararCpf(cpf: string): string {
  const digitos = cpf.replace(/\D/g, '');
  if (digitos.length !== 11) return cpf;
  return `***.${digitos.slice(3, 6)}.***-${digitos.slice(9, 11)}`;
}

function formatarData(dataIso: string): string {
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return dataIso;
  return data.toLocaleDateString('pt-BR');
}

export function AprovacoesColaborador() {
  const [associados, setAssociados] = useState<AssociadoAnalise[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [processandoId, setProcessandoId] = useState<number | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  const [itemPendencia, setItemPendencia] = useState<AssociadoAnalise | null>(
    null,
  );
  const [motivoTexto, setMotivoTexto] = useState('');
  const [erroModal, setErroModal] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  const recarregarAssociados = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const lista = await requisitar<AssociadoAnalise[]>('/associados');
      setAssociados(lista);
    } catch (excecao) {
      setErro(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível carregar os cadastros para análise.',
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    let ativo = true;

    async function buscarInicial() {
      try {
        const lista = await requisitar<AssociadoAnalise[]>('/associados');
        if (!ativo) return;
        setAssociados(lista);
        setErro(null);
      } catch (excecao) {
        if (!ativo) return;
        setErro(
          excecao instanceof ErroApi
            ? excecao.mensagens.join(' ')
            : 'Não foi possível carregar os cadastros para análise.',
        );
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void buscarInicial();

    return () => {
      ativo = false;
    };
  }, []);

  const filaAnalise = useMemo(
    () =>
      associados.filter(
        (item) => item.situacao === 'PENDENTE' || item.situacao === 'EM_ANALISE',
      ),
    [associados],
  );

  function abrirModalPendencia(item: AssociadoAnalise) {
    setItemPendencia(item);
    setMotivoTexto(item.motivoPendencia ?? '');
    setErroModal(null);
  }

  function fecharModalPendencia() {
    if (processandoId !== null) return;
    setItemPendencia(null);
    setMotivoTexto('');
    setErroModal(null);
  }

  async function handleAprovar(item: AssociadoAnalise) {
    setProcessandoId(item.id);
    try {
      const atualizado = await requisitar<AssociadoAnalise>(
        `/associados/${item.id}/aprovar`,
        { metodo: 'PATCH' },
      );
      setAssociados((anterior) =>
        anterior.map((c) => (c.id === item.id ? atualizado : c)),
      );
      mostrarPopup(`Cadastro de ${item.nomeCompleto} aprovado.`);
    } catch (excecao) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível aprovar o cadastro.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  async function handleConfirmarPendencia(evento: React.FormEvent) {
    evento.preventDefault();
    if (!itemPendencia) return;

    const motivoLimpo = motivoTexto.trim();
    if (!motivoLimpo) {
      setErroModal('Informe o motivo da pendência para o associado ajustar.');
      return;
    }

    setProcessandoId(itemPendencia.id);
    setErroModal(null);

    try {
      const atualizado = await requisitar<AssociadoAnalise>(
        `/associados/${itemPendencia.id}/pendenciar`,
        {
          metodo: 'PATCH',
          corpo: { motivo: motivoLimpo },
        },
      );
      setAssociados((anterior) =>
        anterior.map((c) => (c.id === itemPendencia.id ? atualizado : c)),
      );
      mostrarPopup(
        `Cadastro de ${itemPendencia.nomeCompleto} enviado para ajuste.`,
      );
      setItemPendencia(null);
      setMotivoTexto('');
    } catch (excecao) {
      setErroModal(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível registrar a pendência.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div className="space-y-6">
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Aprovações"
          titulo="Aprovação de cadastros"
          subtitulo="Revise os cadastros, aponte pendências com motivo para ajuste ou libere o vínculo."
        />

        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-teal-dark">
                Cadastros em análise e pendentes
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Cadastros devolvidos voltam para análise assim que o associado
                reenvia os ajustes.
              </p>
            </div>

            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold whitespace-nowrap shrink-0">
              {filaAnalise.length}{' '}
              {filaAnalise.length === 1 ? 'cadastro' : 'cadastros'}
            </span>
          </div>

          {carregando && (
            <p className="py-10 text-center text-xs text-slate-500 border-t border-slate-100 mt-6">
              Carregando cadastros...
            </p>
          )}

          {!carregando && erro && (
            <div
              role="alert"
              className="mt-6 flex items-center justify-between gap-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              <span>{erro}</span>
              <button
                type="button"
                onClick={recarregarAssociados}
                className="font-semibold underline cursor-pointer"
              >
                Tentar novamente
              </button>
            </div>
          )}

          {!carregando && !erro && filaAnalise.length === 0 && (
            <div className="py-12 text-center border-t border-slate-100 mt-6">
              <p className="text-xs font-medium text-slate-500">
                Nenhum cadastro pendente ou em análise no momento.
              </p>
            </div>
          )}

          {!carregando && !erro && filaAnalise.length > 0 && (
            <div className="mt-6 divide-y divide-slate-100">
              {filaAnalise.map((item) => {
                const estaProcessando = processandoId === item.id;
                const estaEmReanalise = item.situacao === 'EM_ANALISE';

                return (
                  <div
                    key={item.id}
                    className="py-5 first:pt-2 last:pb-2 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        aria-hidden="true"
                        className="w-9 h-9 rounded-md bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5"
                      >
                        {obterIniciais(item.nomeCompleto)}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-teal-dark">
                            {item.nomeCompleto}
                          </p>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              estaEmReanalise
                                ? 'bg-sky-50 text-sky-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {estaEmReanalise
                              ? 'Reenviado para análise'
                              : 'Aguardando ajuste / análise'}
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.email}
                          {item.telefone ? ` • ${item.telefone}` : ''}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {mascararCpf(item.cpf)} • Cadastro em{' '}
                          {formatarData(item.createdAt)}
                        </p>

                        {item.motivoPendencia && (
                          <div className="mt-2 rounded-md border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
                            <span className="font-semibold">
                              Motivo registrado:{' '}
                            </span>
                            <span>{item.motivoPendencia}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 self-end lg:self-center">
                      <button
                        type="button"
                        disabled={estaProcessando}
                        onClick={() => abrirModalPendencia(item)}
                        className="px-3.5 py-2 rounded-md border border-amber-200 bg-amber-50/60 hover:bg-amber-100/70 disabled:opacity-50 text-xs font-semibold text-amber-800 transition-colors cursor-pointer"
                      >
                        Colocar em pendência
                      </button>

                      <button
                        type="button"
                        disabled={estaProcessando}
                        onClick={() => handleAprovar(item)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <span aria-hidden="true">✓</span>
                        <span>Aprovar cadastro</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {itemPendencia && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-pendencia"
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <h3
              id="titulo-modal-pendencia"
              className="text-sm font-bold text-teal-dark"
            >
              Devolver cadastro para ajuste
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Informe o motivo para{' '}
              <strong className="text-teal-dark">
                {itemPendencia.nomeCompleto}
              </strong>{' '}
              corrigir o cadastro e reenviar para análise.
            </p>

            <form onSubmit={handleConfirmarPendencia} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="motivo-pendencia"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Motivo da pendência
                </label>
                <textarea
                  id="motivo-pendencia"
                  rows={4}
                  maxLength={500}
                  value={motivoTexto}
                  onChange={(e) => setMotivoTexto(e.target.value)}
                  placeholder="Ex.: Atualize o endereço completo ou confira os dados informados."
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-teal-primary focus:outline-none"
                />
              </div>

              {erroModal && (
                <p role="alert" className="text-xs text-red-600">
                  {erroModal}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={processandoId !== null}
                  onClick={fecharModalPendencia}
                  className="px-3.5 py-2 rounded-md border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={processandoId !== null}
                  className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                >
                  {processandoId !== null
                    ? 'Enviando...'
                    : 'Confirmar pendência'}
                </button>
              </div>
            </form>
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