import type { FormEvent } from 'react';

interface ModalPendenciaColaboradorProps {
  nomeAssociado: string;
  motivoTexto: string;
  erroModal: string | null;
  enviando: boolean;
  onChangeMotivo: (valor: string) => void;
  onFechar: () => void;
  onConfirmar: (evento: FormEvent<HTMLFormElement>) => void;
}

export function ModalPendenciaColaborador({
  nomeAssociado,
  motivoTexto,
  erroModal,
  enviando,
  onChangeMotivo,
  onFechar,
  onConfirmar,
}: ModalPendenciaColaboradorProps) {
  return (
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
          <strong className="text-teal-dark">{nomeAssociado}</strong> corrigir o
          cadastro e reenviar para análise.
        </p>

        <form onSubmit={onConfirmar} className="mt-4 space-y-4">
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
              onChange={(e) => onChangeMotivo(e.target.value)}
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
              disabled={enviando}
              onClick={onFechar}
              className="px-3.5 py-2 rounded-md border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
            >
              {enviando ? 'Enviando...' : 'Confirmar pendência'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}