import { useState } from 'react';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';
import { FooterAssociado } from './components/footer/FooterAssocaido';

interface DocumentoAssociado {
  id: string;
  titulo: string;
  atualizadoEm: string;
  status: 'Publicado' | 'Vigente';
  resumo: string;
  nomeArquivo: string;
}

const DOCUMENTOS_MOCK: DocumentoAssociado[] = [
  {
    id: '1',
    titulo: 'Regulamento da associação',
    atualizadoEm: '12/10/2026',
    status: 'Publicado',
    resumo:
      'Normas gerais de convivência, direitos e deveres dos associados, uso de espaços comuns e diretrizes institucionais.',
    nomeArquivo: 'regulamento-associacao-2026.pdf',
  },
  {
    id: '2',
    titulo: 'Termo de adesão',
    atualizadoEm: '13/03/2024',
    status: 'Vigente',
    resumo:
      'Documento comprobatório de vínculo associativo, categoria titular e ciência das condições estatutárias.',
    nomeArquivo: 'termo-adesao-titular.pdf',
  },
];

export function MeusDocumentos() {
  const [documentoSelecionado, setDocumentoSelecionado] =
    useState<DocumentoAssociado | null>(null);

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
        <NavbarAssociado
          breadcrumb="Portal / Documentos"
          titulo="Meus documentos"
          subtitulo="Arquivos e termos vinculados aos cadastros da associação."
        />

        <section className="bg-white rounded-lg border border-slate-200/80 px-6 py-2 mt-7">
          <div className="divide-y divide-slate-100">
            {DOCUMENTOS_MOCK.map((doc) => (
              <div
                key={doc.id}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-10 h-11 rounded-md bg-rose-50 border border-rose-100 text-rose-400 text-[10px] font-bold tracking-wider uppercase flex items-center justify-center shrink-0"
                  >
                    PDF
                  </span>

                  <div className="min-w-0">
                    <h2 className="text-xs sm:text-sm font-semibold text-teal-dark truncate">
                      {doc.titulo}
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Atualizado em {doc.atualizadoEm}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-5 self-end sm:self-auto shrink-0">
                  <span className="text-[11px] font-semibold text-teal-primary">
                    {doc.status}
                  </span>

                  <button
                    type="button"
                    onClick={() => setDocumentoSelecionado(doc)}
                    className="text-[11px] font-medium text-teal-dark hover:text-teal-primary transition-colors cursor-pointer"
                  >
                    Visualizar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {documentoSelecionado && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-documento"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  {documentoSelecionado.nomeArquivo}
                </span>
                <h3
                  id="titulo-modal-documento"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  {documentoSelecionado.titulo}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setDocumentoSelecionado(null)}
                className="text-xs text-slate-400 hover:text-teal-dark cursor-pointer"
              >
                Fechar ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mt-4">
              {documentoSelecionado.resumo}
            </p>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>Atualizado em {documentoSelecionado.atualizadoEm}</span>
              <span className="font-semibold text-teal-primary">
                {documentoSelecionado.status}
              </span>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setDocumentoSelecionado(null)}
                className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Concluir leitura
              </button>
            </div>
          </div>
        </div>
      )}

      <FooterAssociado />
    </div>
  );
}