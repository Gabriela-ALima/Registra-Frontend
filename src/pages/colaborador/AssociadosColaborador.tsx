import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';

type StatusAssociado = 'Ativo' | 'Pendente' | 'Inativo';
type CategoriaAssociado = 'Titular' | 'Voluntário' | 'Benemérito';

interface AssociadoItem {
  id: string;
  nome: string;
  cpfMascarado: string;
  email: string;
  telefone: string;
  categoria: CategoriaAssociado;
  entrada: string;
  status: StatusAssociado;
}

interface LocationStateAssociados {
  abrirModalNovo?: boolean;
}

const ASSOCIADOS_MOCK: AssociadoItem[] = [
  {
    id: '1',
    nome: 'Mariana Costa',
    cpfMascarado: '***.482.***-10',
    email: 'mariana@exemplo.com',
    telefone: '(19) 99631-4240',
    categoria: 'Titular',
    entrada: '12/03/2024',
    status: 'Ativo',
  },
  {
    id: '2',
    nome: 'João Oliveira',
    cpfMascarado: '***.125.***-44',
    email: 'joao@exemplo.com',
    telefone: '(19) 99102-8331',
    categoria: 'Titular',
    entrada: '20/05/2024',
    status: 'Ativo',
  },
  {
    id: '3',
    nome: 'Ana Martins',
    cpfMascarado: '***.907.***-21',
    email: 'ana@exemplo.com',
    telefone: '(19) 99221-6520',
    categoria: 'Voluntário',
    entrada: '28/10/2026',
    status: 'Pendente',
  },
  {
    id: '4',
    nome: 'Carlos Souza',
    cpfMascarado: '***.344.***-08',
    email: 'carlos@exemplo.com',
    telefone: '(19) 98902-1435',
    categoria: 'Titular',
    entrada: '27/10/2026',
    status: 'Pendente',
  },
  {
    id: '5',
    nome: 'Helena Lima',
    cpfMascarado: '***.781.***-92',
    email: 'helena@exemplo.com',
    telefone: '(19) 99781-0023',
    categoria: 'Benemérito',
    entrada: '03/08/2023',
    status: 'Inativo',
  },
];

function formatarCpfMascarado(valor: string): string {
  const digitos = valor.replace(/\D/g, '');
  if (digitos.length >= 9) {
    const meio = digitos.slice(3, 6);
    const fim = digitos.slice(9, 11).padEnd(2, '0');
    return `***.${meio}.***-${fim}`;
  }
  return valor.trim() || '***.000.***-00';
}

function obterDataHoje(): string {
  const hoje = new Date();
  const dia = String(hoje.getDate()).padStart(2, '0');
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const ano = hoje.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

export function AssociadosColaborador() {
  const location = useLocation();
  const state = (location.state as LocationStateAssociados | null) ?? null;

  const [associados, setAssociados] = useState<AssociadoItem[]>(ASSOCIADOS_MOCK);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<'Todos' | StatusAssociado>('Todos');

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);

  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [categoria, setCategoria] = useState<CategoriaAssociado>('Titular');
  const [statusForm, setStatusForm] = useState<StatusAssociado>('Ativo');
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  useEffect(() => {
    if (state?.abrirModalNovo) {
      abrirModalNovo();
    }
  }, [state?.abrirModalNovo]);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  function abrirModalNovo() {
    setEditandoId(null);
    setNome('');
    setCpf('');
    setEmail('');
    setTelefone('');
    setCategoria('Titular');
    setStatusForm('Ativo');
    setErroForm(null);
    setModalAberto(true);
  }

  function abrirModalEditar(item: AssociadoItem) {
    setEditandoId(item.id);
    setNome(item.nome);
    setCpf(item.cpfMascarado);
    setEmail(item.email);
    setTelefone(item.telefone);
    setCategoria(item.categoria);
    setStatusForm(item.status);
    setErroForm(null);
    setModalAberto(true);
  }

  function handleSalvarAssociado(e: React.FormEvent) {
    e.preventDefault();

    if (!nome.trim() || !email.trim()) {
      setErroForm('Preencha pelo menos o nome e o e-mail do associado.');
      return;
    }

    if (editandoId) {
      setAssociados((anterior) =>
        anterior.map((item) =>
          item.id === editandoId
            ? {
                ...item,
                nome: nome.trim(),
                cpfMascarado: cpf.includes('*') ? cpf.trim() : formatarCpfMascarado(cpf),
                email: email.trim(),
                telefone: telefone.trim() || item.telefone,
                categoria,
                status: statusForm,
              }
            : item
        )
      );
      setModalAberto(false);
      mostrarPopup(`Dados de ${nome.trim()} atualizados.`);
      return;
    }

    const novoAssociado: AssociadoItem = {
      id: `${Date.now()}`,
      nome: nome.trim(),
      cpfMascarado: formatarCpfMascarado(cpf),
      email: email.trim(),
      telefone: telefone.trim() || '(19) 99000-0000',
      categoria,
      entrada: obterDataHoje(),
      status: statusForm,
    };

    setAssociados((anterior) => [novoAssociado, ...anterior]);
    setModalAberto(false);
    mostrarPopup(`Associado ${novoAssociado.nome} cadastrado.`);
  }

  function handleAlternarStatus(item: AssociadoItem) {
    const proximoStatus: StatusAssociado =
      item.status === 'Ativo' ? 'Inativo' : 'Ativo';

    setAssociados((anterior) =>
      anterior.map((reg) =>
        reg.id === item.id ? { ...reg, status: proximoStatus } : reg
      )
    );

    mostrarPopup(
      `${item.nome} agora está com status ${proximoStatus}.`
    );
  }

  const associadosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return associados.filter((item) => {
      const bateStatus =
        filtroStatus === 'Todos' || item.status === filtroStatus;

      const bateBusca =
        !termo ||
        item.nome.toLowerCase().includes(termo) ||
        item.email.toLowerCase().includes(termo);

      return bateStatus && bateBusca;
    });
  }, [associados, busca, filtroStatus]);

  function renderStatusBadge(status: StatusAssociado) {
    if (status === 'Ativo') {
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
          Ativo
        </span>
      );
    }

    if (status === 'Pendente') {
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-700">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
          Pendente
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-rose-600">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
        Inativo
      </span>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div className="space-y-5">
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Associados"
          titulo="Associados"
          subtitulo="Cadastre, localize e acompanhe todos os vínculos da associação."
          acao={
            <button
              type="button"
              onClick={abrirModalNovo}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>+ Novo associado</span>
            </button>
          }
        />

        <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <span
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none"
            >
              
            </span>
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome ou e-mail"
              aria-label="Buscar por nome ou e-mail"
              className="w-full h-10 pl-9 pr-4 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
            />
          </div>

          <select
            value={filtroStatus}
            onChange={(e) =>
              setFiltroStatus(e.target.value as 'Todos' | StatusAssociado)
            }
            aria-label="Filtrar por status"
            className="h-10 px-3.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-teal-dark focus:outline-none focus:border-teal-primary sm:w-32 cursor-pointer"
          >
            <option value="Todos">Todos</option>
            <option value="Ativo">Ativo</option>
            <option value="Pendente">Pendente</option>
            <option value="Inativo">Inativo</option>
          </select>
        </section>

        <section className="bg-white rounded-lg border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-teal-dark">
            Diretório de associados
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {associadosFiltrados.length}{' '}
            {associadosFiltrados.length === 1
              ? 'registro encontrado'
              : 'registros encontrados'}
          </p>

          <div className="overflow-x-auto mt-5">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/80 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-400">
                  <th className="py-3 px-4 rounded-l-md">Associado</th>
                  <th className="py-3 px-4">Contato</th>
                  <th className="py-3 px-4">Categoria</th>
                  <th className="py-3 px-4">Entrada</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 rounded-r-md">Ação</th>
                </tr>
              </thead>

              {associadosFiltrados.length === 0 ? (
                <tbody>
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      Nenhum associado encontrado com os filtros atuais.
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-slate-100 text-xs">
                  {associadosFiltrados.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50">
                      <td className="py-4 px-4 align-top">
                        <span className="font-semibold text-teal-dark block">
                          {item.nome}
                        </span>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {item.cpfMascarado}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <span className="text-slate-600 block">{item.email}</span>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {item.telefone}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-top text-slate-600">
                        {item.categoria}
                      </td>

                      <td className="py-4 px-4 align-top text-slate-500 whitespace-nowrap">
                        {item.entrada}
                      </td>

                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        {renderStatusBadge(item.status)}
                      </td>

                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <div className="flex items-center gap-3 text-[11px] font-medium">
                          <button
                            type="button"
                            onClick={() => abrirModalEditar(item)}
                            className="text-teal-primary hover:underline cursor-pointer"
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            onClick={() => handleAlternarStatus(item)}
                            className={
                              item.status === 'Ativo'
                                ? 'text-rose-600 hover:underline cursor-pointer'
                                : 'text-teal-primary hover:underline cursor-pointer'
                            }
                          >
                            {item.status === 'Ativo' ? 'Inativar' : 'Ativar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              )}
            </table>
          </div>
        </section>
      </div>

      {modalAberto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-associado"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Associação Exemplo / Associados
                </span>
                <h2
                  id="titulo-modal-associado"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  {editandoId ? 'Editar associado' : 'Novo associado'}
                </h2>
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

            <form onSubmit={handleSalvarAssociado} className="mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="nome-associado"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Nome completo
                </label>
                <input
                  id="nome-associado"
                  type="text"
                  value={nome}
                  onChange={(e) => {
                    setNome(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  placeholder="Ex.: Lucas Ferreira"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="cpf-associado"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    CPF
                  </label>
                  <input
                    id="cpf-associado"
                    type="text"
                    value={cpf}
                    onChange={(e) => setCpf(e.target.value)}
                    placeholder="000.000.000-00"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="telefone-associado"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Telefone
                  </label>
                  <input
                    id="telefone-associado"
                    type="text"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(19) 99999-0000"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email-associado"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  E-mail
                </label>
                <input
                  id="email-associado"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (erroForm) setErroForm(null);
                  }}
                  placeholder="associado@exemplo.com"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="categoria-associado"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Categoria
                  </label>
                  <select
                    id="categoria-associado"
                    value={categoria}
                    onChange={(e) =>
                      setCategoria(e.target.value as CategoriaAssociado)
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark focus:outline-none focus:border-teal-primary cursor-pointer"
                  >
                    <option value="Titular">Titular</option>
                    <option value="Voluntário">Voluntário</option>
                    <option value="Benemérito">Benemérito</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="status-associado"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Status
                  </label>
                  <select
                    id="status-associado"
                    value={statusForm}
                    onChange={(e) =>
                      setStatusForm(e.target.value as StatusAssociado)
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark focus:outline-none focus:border-teal-primary cursor-pointer"
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Inativo">Inativo</option>
                  </select>
                </div>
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
                  {editandoId ? 'Salvar alterações' : 'Cadastrar'}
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