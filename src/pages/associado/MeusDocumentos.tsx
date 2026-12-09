import { useState } from 'react';
import { buscarMeuCadastro } from '../../api/associados';
import { ErroApi } from '../../api/cliente';
import { aceitarTermoVigente, buscarTermoVigente } from '../../api/termos';
import { useCarregar } from '../../hooks/useCarregar';
import { FooterAssociado } from './components/footer/FooterAssocaido';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';

function formatarDataPtBr(dataIso?: string): string {
  if (!dataIso) {
    return '—';
  }

  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) {
    return dataIso.slice(0, 10);
  }

  return data.toLocaleDateString('pt-BR');
}

export function MeusDocumentos() {
  const {
    dados: termo,
    erro: erroTermo,
    carregando: carregandoTermo,
    recarregar: recarregarTermo,
  } = useCarregar(buscarTermoVigente);

  const {
    dados: associado,
    carregando: carregandoAssociado,
    recarregar: recarregarAssociado,
  } = useCarregar(buscarMeuCadastro);

  const [modalAberto, setModalAberto] = useState(false);
  const [aceitando, setAceitando] = useState(false);
  const [erroAceite, setErroAceite] = useState<string | null>(null);
  const [aceiteConcluido, setAceiteConcluido] = useState(false);

  const carregando = carregandoTermo || carregandoAssociado;
  const termoJaAceito =
    Boolean(associado?.cadastroConcluido) || aceiteConcluido;
  const statusTexto = termoJaAceito ? 'Aceito' : 'Pendente';

  async function lidarComAceite() {
    if (!termo || aceitando) {
      return;
    }

    setAceitando(true);
    setErroAceite(null);

    try {
      await aceitarTermoVigente({ versao: termo.versao });
      setAceiteConcluido(true);
      recarregarAssociado();
      setModalAberto(false);
    } catch (excecao: unknown) {
      setErroAceite(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível registrar o aceite do termo.',
      );
    } finally {
      setAceitando(false);
    }
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
        <NavbarAssociado
          breadcrumb="Portal / Documentos"
          titulo="Meus documentos"
          subtitulo="Termo de aceite vigente vinculado ao seu cadastro."
        />

        <section className="bg-white rounded-lg border border-slate-200/80 px-6 py-5 mt-7">
          {carregando && (
            <p className="text-sm text-slate-600">
              Carregando termo de aceite...
            </p>
          )}

          {erroTermo && !carregandoTermo && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-red-600">{erroTermo}</p>
              <div>
                <button
                  type="button"
                  onClick={recarregarTermo}
                  className="bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
                >
                  Tentar novamente
                </button>
              </div>
            </div>
          )}

          {!carregando && !erroTermo && !termo && (
            <p className="text-xs text-slate-500 py-4">
              Nenhum termo vigente disponível no momento.
            </p>
          )}

          {!carregando && !erroTermo && termo && (
            <div className="divide-y divide-slate-100">
              <div className="py-5 first:pt-2 last:pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-10 h-11 rounded-md bg-teal-50 border border-teal-100 text-teal-primary text-[10px] font-bold tracking-wider uppercase flex items-center justify-center shrink-0"
                  >
                    v{termo.versao}
                  </span>

                  <div className="min-w-0">
                    <h2 className="text-xs sm:text-sm font-semibold text-teal-dark truncate">
                      Termo de aceite e condições de associação
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Versão {termo.versao} • Vigente desde{' '}
                      {formatarDataPtBr(termo.criadoEm)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-5 self-end sm:self-auto shrink-0">
                  <span
                    className={`text-[11px] font-semibold ${
                      termoJaAceito ? 'text-teal-primary' : 'text-amber-600'
                    }`}
                  >
                    {statusTexto}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setErroAceite(null);
                      setModalAberto(true);
                    }}
                    className="text-[11px] font-medium text-teal-dark hover:text-teal-primary transition-colors cursor-pointer"
                  >
                    {termoJaAceito ? 'Visualizar' : 'Ler e aceitar'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {modalAberto && termo && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-termo"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-2xl w-full p-6 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Versão {termo.versao} • {statusTexto}
                </span>
                <h3
                  id="titulo-modal-termo"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  Termo de aceite e condições de associação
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

            {erroAceite && (
              <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {erroAceite}
              </div>
            )}

            <div className="mt-4 overflow-y-auto pr-1 text-xs text-slate-600 leading-relaxed whitespace-pre-line border-y border-slate-100 py-4">
              {termo.conteudo}
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 text-[11px] text-slate-400">
              <span>Criado em {formatarDataPtBr(termo.criadoEm)}</span>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="px-3.5 py-2 rounded-md border border-slate-200 text-teal-dark hover:bg-slate-50 text-xs font-medium transition-colors cursor-pointer"
                >
                  Fechar
                </button>

                {!termoJaAceito && (
                  <button
                    type="button"
                    disabled={aceitando}
                    onClick={lidarComAceite}
                    className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {aceitando ? 'Registrando aceite...' : 'Aceitar termo'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <FooterAssociado />
    </div>
  );
}