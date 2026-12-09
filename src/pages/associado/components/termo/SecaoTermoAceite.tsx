import { useState } from 'react';
import { ErroApi } from '../../../../api/cliente';
import { aceitarTermoVigente, buscarTermoVigente } from '../../../../api/termos';
import { useCarregar } from '../../../../hooks/useCarregar';

interface SecaoTermoAceiteProps {
  aoAceitar: () => void;
}

export function SecaoTermoAceite({ aoAceitar }: SecaoTermoAceiteProps) {
  const {
    dados: termo,
    erro: erroTermo,
    carregando,
    recarregar,
  } = useCarregar(buscarTermoVigente);

  const [concordo, setConcordo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function aceitar() {
    if (!termo) return;

    setErro(null);
    setEnviando(true);

    try {
      await aceitarTermoVigente({ versao: termo.versao });
      aoAceitar();
    } catch (excecao) {
      setErro(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível registrar o aceite.',
      );

      if (excecao instanceof ErroApi && excecao.status === 409) {
        setConcordo(false);
        recarregar();
        aoAceitar();
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="bg-white rounded-lg border border-amber-200/90 p-6 sm:p-8 mt-5">
      <h2 className="text-sm font-bold text-teal-dark">
        Termo de aceite e condições de associação
      </h2>
      <p className="text-[11px] text-slate-500 mt-1">
        Seu cadastro só é concluído depois do aceite do termo.
      </p>

      {carregando && !termo && (
        <p className="mt-5 text-xs text-slate-500">Carregando o termo...</p>
      )}

      {erroTermo && (
        <div
          role="alert"
          className="mt-5 flex items-center justify-between gap-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          <span>{erroTermo}</span>
          <button
            type="button"
            onClick={recarregar}
            className="font-semibold underline cursor-pointer"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {termo && (
        <>
          <div className="mt-5 max-h-64 overflow-y-auto rounded-md border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 whitespace-pre-line">
            {termo.conteudo}
          </div>

          <p className="text-[11px] text-slate-400 mt-2">
            Versão {termo.versao}
          </p>

          <label className="mt-5 flex items-start gap-2.5 text-xs text-teal-dark cursor-pointer">
            <input
              type="checkbox"
              checked={concordo}
              onChange={(e) => setConcordo(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-teal-primary cursor-pointer"
            />
            <span>Li e concordo com os termos de associação.</span>
          </label>

          {erro && (
            <p
              role="alert"
              className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700"
            >
              {erro}
            </p>
          )}

          <button
            type="button"
            onClick={() => void aceitar()}
            disabled={!concordo || enviando}
            className="mt-5 inline-flex items-center gap-2 bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold px-4 py-2.5 rounded-md transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {enviando ? 'Registrando...' : 'Aceitar o termo'}
          </button>
        </>
      )}
    </section>
  );
}