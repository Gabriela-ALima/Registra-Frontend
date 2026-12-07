import { useState } from 'react';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';
import { FooterAssociado } from './components/footer/FooterAssocaido';

type StatusSolicitacao = 'Pendente' | 'Em análise' | 'Concluída';

interface SolicitacaoItem {
  id: string;
  protocolo: string;
  assunto: string;
  descricao: string;
  abertura: string;
  status: StatusSolicitacao;
}

const SOLICITACOES_MOCK: SolicitacaoItem[] = [
  {
    id: '1',
    protocolo: 'SOL-10428',
    assunto: 'Atualização de categoria',
    descricao: 'Solicitação de revisão da categoria de associado.',
    abertura: '22/10/2026',
    status: 'Pendente',
  },
];

function obterDataAtualFormatada() {
  const hoje = new Date();
  const dia = String(hoje.getDate()).padStart(2, '0');
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const ano = hoje.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

export function SolicitacoesAssociado() {
  const [solicitacoes, setSolicitacoes] =
    useState<SolicitacaoItem[]>(SOLICITACOES_MOCK);
  const [modalAberto, setModalAberto] = useState(false);
  const [assunto, setAssunto] = useState('');
  const [descricao, setDescricao] = useState('');
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  function abrirModal() {
    setAssunto('');
    setDescricao('');
    setErroForm(null);
    setModalAberto(true);
  }

  function handleCriarSolicitacao(e: React.FormEvent) {
    e.preventDefault();

    if (!assunto.trim()) {
      setErroForm('Informe o assunto da solicitação.');
      return;
    }

    const numeroAleatorio = Math.floor(10500 + Math.random() * 89000);
    const novoProtocolo = `SOL-${numeroAleatorio}`;

    const novaSolicitacao: SolicitacaoItem = {
      id: `${Date.now()}`,
      protocolo: novoProtocolo,
      assunto: assunto.trim(),
      descricao: descricao.trim(),
      abertura: obterDataAtualFormatada(),
      status: 'Pendente',
    };

    setSolicitacoes((anterior) => [novaSolicitacao, ...anterior]);
    setModalAberto(false);
    setAssunto('');
    setDescricao('');
    setErroForm(null);
    mostrarPopup(`Solicitação ${novoProtocolo} enviada com sucesso.`);
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
        <NavbarAssociado
          breadcrumb="Portal / Solicitações"
          titulo="Solicitações"
          subtitulo="Envie pedidos e acompanhe o retorno da associação."
          acao={
            <button
              type="button"
              onClick={abrirModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>+ Nova solicitação</span>
            </button>
          }
        />

        <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-7">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/80 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-400">
                  <th className="py-3 px-4 rounded-l-md">Protocolo</th>
                  <th className="py-3 px-4">Assunto</th>
                  <th className="py-3 px-4">Abertura</th>
                  <th className="py-3 px-4 rounded-r-md">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-xs">
                {solicitacoes.map((item) => (
                  <tr key={item.id}>
                    <td className="py-4 px-4 font-medium text-teal-dark whitespace-nowrap">
                      {item.protocolo}
                    </td>
                    <td className="py-4 px-4 text-teal-dark">
                      <span className="block">{item.assunto}</span>
                      {item.descricao && (
                        <span className="block text-[11px] text-slate-400 mt-0.5">
                          {item.descricao}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-slate-500 whitespace-nowrap">
                      {item.abertura}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {modalAberto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-solicitacao"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Portal / Solicitações
                </span>
                <h2
                  id="titulo-modal-solicitacao"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  Nova solicitação
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Preencha os dados abaixo para registrar um novo pedido.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalAberto(false)}
                aria-label="Fechar modal"
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCriarSolicitacao} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="assunto-solicitacao"
                  className="block text-[11px] font-semibold text-teal-dark mb-1.5"
                >
                  Assunto
                </label>
                <input
                  id="assunto-solicitacao"
                  type="text"
                  value={assunto}
                  onChange={(e) => {
                    setAssunto(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  placeholder="Ex.: Segunda via de carteirinha, atualização de dados..."
                  className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="descricao-solicitacao"
                  className="block text-[11px] font-semibold text-teal-dark mb-1.5"
                >
                  Descrição (opcional)
                </label>
                <textarea
                  id="descricao-solicitacao"
                  rows={3}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Descreva brevemente o que você precisa..."
                  className="w-full p-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary resize-none"
                />
              </div>

              {erroForm && (
                <p className="text-[11px] font-medium text-rose-600">
                  {erroForm}
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="px-3.5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Enviar solicitação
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