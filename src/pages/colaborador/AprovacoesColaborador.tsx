import { useState } from 'react';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';

interface CadastroPendenteItem {
  id: string;
  nome: string;
  iniciais: string;
  email: string;
  telefone: string;
  cpfMascarado: string;
  dataCadastro: string;
}

const CADASTROS_PENDENTES_MOCK: CadastroPendenteItem[] = [
  {
    id: '1',
    nome: 'Ana Martins',
    iniciais: 'AM',
    email: 'ana@exemplo.com',
    telefone: '(19) 99221-6520',
    cpfMascarado: '***.907.***-21',
    dataCadastro: '28/10/2026',
  },
  {
    id: '2',
    nome: 'Carlos Souza',
    iniciais: 'CS',
    email: 'carlos@exemplo.com',
    telefone: '(19) 98902-1435',
    cpfMascarado: '***.344.***-08',
    dataCadastro: '27/10/2026',
  },
];

export function AprovacoesColaborador() {
  const [pendentes, setPendentes] = useState<CadastroPendenteItem[]>(
    CADASTROS_PENDENTES_MOCK
  );
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  function handleAprovar(item: CadastroPendenteItem) {
    setPendentes((anterior) => anterior.filter((c) => c.id !== item.id));
    mostrarPopup(`Cadastro de ${item.nome} aprovado. Acesso liberado.`);
  }

  function handleRecusar(item: CadastroPendenteItem) {
    setPendentes((anterior) => anterior.filter((c) => c.id !== item.id));
    mostrarPopup(`Cadastro de ${item.nome} recusado.`);
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div className="space-y-6">
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Aprovações"
          titulo="Aprovação de cadastros"
          subtitulo="Revise os dados enviados antes de criar um novo vínculo."
        />

        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-teal-dark">
                Cadastros aguardando análise
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                A aprovação libera o acesso ao portal do associado.
              </p>
            </div>

            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold whitespace-nowrap shrink-0">
              {pendentes.length}{' '}
              {pendentes.length === 1 ? 'pendente' : 'pendentes'}
            </span>
          </div>

          {pendentes.length === 0 ? (
            <div className="py-12 text-center border-t border-slate-100 mt-6">
              <p className="text-xs font-medium text-slate-500">
                Nenhum cadastro aguardando análise no momento.
              </p>
            </div>
          ) : (
            <div className="mt-6 divide-y divide-slate-100">
              {pendentes.map((item) => (
                <div
                  key={item.id}
                  className="py-5 first:pt-2 last:pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      aria-hidden="true"
                      className="w-9 h-9 rounded-md bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5"
                    >
                      {item.iniciais}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-teal-dark">
                        {item.nome}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.email} • {item.telefone}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {item.cpfMascarado} • Cadastro em {item.dataCadastro}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleRecusar(item)}
                      className="px-3.5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 transition-colors cursor-pointer"
                    >
                      Recusar
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAprovar(item)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <span aria-hidden="true">✓</span>
                      <span>Aprovar cadastro</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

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