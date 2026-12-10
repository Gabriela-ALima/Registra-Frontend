import { useState } from 'react';
import { buscarMeuCadastro } from '../../api/associados';
import { ErroApi } from '../../api/cliente';
import { aceitarTermoVigente, buscarTermoVigente } from '../../api/termos';
import { useCarregar } from '../../hooks/useCarregar';
import { formatarDataPtBr } from '../../utils/formatadores';
import { SecaoAssociado } from './components/card/SecaoAssociado';
import { EstadoCarregamentoAssociado } from './components/estado/EstadoCarregamentoAssociado';
import { ModalTermoAssociado } from './components/modal/ModalTermoAssociado';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';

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
  const exibirTermo = !carregando && !erroTermo && Boolean(termo);
  const semTermo = !carregando && !erroTermo && !termo;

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
    <div className="space-y-5">
      <NavbarAssociado
        breadcrumb="Portal / Documentos"
        titulo="Meus documentos"
        subtitulo="Termo de aceite vigente vinculado ao seu cadastro."
      />

      <EstadoCarregamentoAssociado
        carregando={carregando}
        erro={erroTermo}
        mensagemCarregando="Carregando termo de aceite..."
        onTentarNovamente={recarregarTermo}
      />

      {semTermo && (
        <SecaoAssociado className="mt-7">
          <p className="text-xs text-slate-500">
            Nenhum termo vigente disponível no momento.
          </p>
        </SecaoAssociado>
      )}

      {exibirTermo && termo && (
        <SecaoAssociado className="px-6 py-5 mt-7">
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
        </SecaoAssociado>
      )}

      {modalAberto && termo && (
        <ModalTermoAssociado
          termo={termo}
          termoJaAceito={termoJaAceito}
          statusTexto={statusTexto}
          aceitando={aceitando}
          erroAceite={erroAceite}
          onFechar={() => setModalAberto(false)}
          onAceitar={lidarComAceite}
        />
      )}
    </div>
  );
}