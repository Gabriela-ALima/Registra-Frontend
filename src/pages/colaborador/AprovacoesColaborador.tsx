import { useMemo, useState, type FormEvent } from 'react';
import { ErroApi, requisitar } from '../../api/cliente';
import { useCarregar } from '../../hooks/useCarregar';
import { SecaoAssociado } from '../associado/components/card/SecaoAssociado';
import { ToastAssociado } from '../associado/components/estado/ToastAssociado';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import {
  ItemFilaAprovacao,
  type AssociadoAnalise,
} from './components/aprovacoes/ItemFilaAprovacao';
import { ModalPendenciaColaborador } from './components/modal/ModalPendenciaColaborador';

function listarAssociadosAnalise(): Promise<AssociadoAnalise[]> {
  return requisitar<AssociadoAnalise[]>('/associados');
}

export function AprovacoesColaborador() {
  const { dados: carregados, erro, carregando, recarregar } = useCarregar(
    listarAssociadosAnalise,
  );

  const [atualizacoesLocais, setAtualizacoesLocais] = useState<
    Record<number, AssociadoAnalise>
  >({});
  const [processandoId, setProcessandoId] = useState<number | null>(null);
  const [popup, setPopup] = useState<string | null>(null);
  const [itemPendencia, setItemPendencia] = useState<AssociadoAnalise | null>(
    null,
  );
  const [motivoTexto, setMotivoTexto] = useState('');
  const [erroModal, setErroModal] = useState<string | null>(null);

  const filaAnalise = useMemo(() => {
    const base = carregados ?? [];
    return base
      .map((item) => atualizacoesLocais[item.id] ?? item)
      .filter(
        (item) => item.situacao === 'PENDENTE' || item.situacao === 'EM_ANALISE',
      );
  }, [carregados, atualizacoesLocais]);

  function mostrarPopup(msg: string) {
    setPopup(msg);
    window.setTimeout(
      () => setPopup((atual) => (atual === msg ? null : atual)),
      3200,
    );
  }

  function registrarAtualizacao(atualizado: AssociadoAnalise) {
    setAtualizacoesLocais((anterior) => ({
      ...anterior,
      [atualizado.id]: atualizado,
    }));
  }

  async function handleAprovar(item: AssociadoAnalise) {
    setProcessandoId(item.id);
    try {
      const atualizado = await requisitar<AssociadoAnalise>(
        `/associados/${item.id}/aprovar`,
        { metodo: 'PATCH' },
      );
      registrarAtualizacao(atualizado);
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

  async function handleConfirmarPendencia(evento: FormEvent<HTMLFormElement>) {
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
        { metodo: 'PATCH', corpo: { motivo: motivoLimpo } },
      );
      registrarAtualizacao(atualizado);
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
    <div className="space-y-6">
      <NavbarAssociado
        breadcrumb="Associação Exemplo / Aprovações"
        titulo="Aprovação de cadastros"
        subtitulo="Revise os cadastros, aponte pendências com motivo para ajuste ou libere o vínculo."
      />

      <SecaoAssociado>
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
              onClick={recarregar}
              className="font-semibold underline cursor-pointer"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!carregando && !erro && filaAnalise.length === 0 && (
          <p className="py-12 text-center text-xs font-medium text-slate-500 border-t border-slate-100 mt-6">
            Nenhum cadastro pendente ou em análise no momento.
          </p>
        )}

        {!carregando && !erro && filaAnalise.length > 0 && (
          <div className="mt-6 divide-y divide-slate-100">
            {filaAnalise.map((item) => (
              <ItemFilaAprovacao
                key={item.id}
                item={item}
                processando={processandoId === item.id}
                onPendenciar={(alvo) => {
                  setItemPendencia(alvo);
                  setMotivoTexto(alvo.motivoPendencia ?? '');
                  setErroModal(null);
                }}
                onAprovar={handleAprovar}
              />
            ))}
          </div>
        )}
      </SecaoAssociado>

      {itemPendencia && (
        <ModalPendenciaColaborador
          nomeAssociado={itemPendencia.nomeCompleto}
          motivoTexto={motivoTexto}
          erroModal={erroModal}
          enviando={processandoId === itemPendencia.id}
          onChangeMotivo={setMotivoTexto}
          onFechar={() => {
            if (processandoId !== null) return;
            setItemPendencia(null);
            setMotivoTexto('');
            setErroModal(null);
          }}
          onConfirmar={handleConfirmarPendencia}
        />
      )}

      <ToastAssociado mensagem={popup} />
    </div>
  );
}