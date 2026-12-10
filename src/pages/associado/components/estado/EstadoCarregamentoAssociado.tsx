interface EstadoCarregamentoAssociadoProps {
  carregando: boolean;
  erro: string | null;
  mensagemCarregando: string;
  onTentarNovamente: () => void;
}

export function EstadoCarregamentoAssociado({
  carregando,
  erro,
  mensagemCarregando,
  onTentarNovamente,
}: EstadoCarregamentoAssociadoProps) {
  if (carregando) {
    return (
      <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-7">
        <p className="text-sm text-slate-600">{mensagemCarregando}</p>
      </section>
    );
  }

  if (erro) {
    return (
      <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-7 flex flex-col gap-3">
        <p className="text-sm text-red-600">{erro}</p>
        <div>
          <button
            type="button"
            onClick={onTentarNovamente}
            className="bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
          >
            Tentar novamente
          </button>
        </div>
      </section>
    );
  }

  return null;
}