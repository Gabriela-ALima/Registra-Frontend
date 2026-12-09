import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import { FooterAssociado } from '../associado/components/footer/FooterAssocaido';
import { ErroApi, requisitar } from '../../api/cliente';

type SituacaoApi = 'ATIVO' | 'INATIVO' | 'PENDENTE' | 'EM_ANALISE';
type FiltroStatus = 'Todos' | SituacaoApi;

interface AssociadoApi {
  id: number;
  nomeCompleto: string;
  cpf: string;
  email: string;
  telefone: string | null;
  dataNascimento: string;
  endereco: string;
  cidade: string;
  estado: string;
  situacao: SituacaoApi;
  motivoPendencia: string | null;
  cadastroConcluido: boolean;
  createdAt: string;
}

interface LocationStateAssociados {
  abrirModalNovo?: boolean;
}

function mascararCpf(cpf: string): string {
  const digitos = cpf.replace(/\D/g, '');
  if (digitos.length !== 11) return cpf;
  return `***.${digitos.slice(3, 6)}.***-${digitos.slice(9, 11)}`;
}

function formatarData(dataIso: string): string {
  if (!dataIso) return '—';
  const parteData = dataIso.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(parteData)) {
    const [ano, mes, dia] = parteData.split('-');
    return `${dia}/${mes}/${ano}`;
  }
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return dataIso;
  return data.toLocaleDateString('pt-BR');
}

function rotuloSituacao(situacao: SituacaoApi): string {
  switch (situacao) {
    case 'ATIVO':
      return 'Ativo';
    case 'PENDENTE':
      return 'Pendente';
    case 'EM_ANALISE':
      return 'Em análise';
    case 'INATIVO':
      return 'Inativo';
  }
}

export function AssociadosColaborador() {
  const location = useLocation();
  const state = (location.state as LocationStateAssociados | null) ?? null;

  const [associados, setAssociados] = useState<AssociadoApi[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('Todos');

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoItem, setEditandoItem] = useState<AssociadoApi | null>(null);

  const [nomeCompleto, setNomeCompleto] = useState('');
  const [cpf, setCpf] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [endereco, setEndereco] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('RS');
  const [senha, setSenha] = useState('');

  const [erroForm, setErroForm] = useState<string | null>(null);
  const [popupMensagem, setPopupMensagem] = useState<string | null>(null);

  function mostrarPopup(mensagem: string) {
    setPopupMensagem(mensagem);
    window.setTimeout(() => {
      setPopupMensagem((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  }

  const recarregarAssociados = useCallback(async () => {
    setCarregando(true);
    setErroCarga(null);
    try {
      const lista = await requisitar<AssociadoApi[]>('/associados');
      setAssociados(lista);
    } catch (excecao) {
      setErroCarga(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível carregar os associados.',
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    let ativo = true;

    async function buscarInicial() {
      try {
        const lista = await requisitar<AssociadoApi[]>('/associados');
        if (!ativo) return;
        setAssociados(lista);
        setErroCarga(null);
      } catch (excecao) {
        if (!ativo) return;
        setErroCarga(
          excecao instanceof ErroApi
            ? excecao.mensagens.join(' ')
            : 'Não foi possível carregar os associados.',
        );
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void buscarInicial();

    return () => {
      ativo = false;
    };
  }, []);

  function prepararNovoModal() {
    setEditandoItem(null);
    setNomeCompleto('');
    setCpf('');
    setEmail('');
    setTelefone('');
    setDataNascimento('');
    setEndereco('');
    setCidade('');
    setEstado('RS');
    setSenha('');
    setErroForm(null);
    setModalAberto(true);
  }

  function abrirModalEditar(item: AssociadoApi) {
    setEditandoItem(item);
    setNomeCompleto(item.nomeCompleto);
    setCpf(item.cpf);
    setEmail(item.email);
    setTelefone(item.telefone ?? '');
    setDataNascimento(item.dataNascimento ? item.dataNascimento.slice(0, 10) : '');
    setEndereco(item.endereco ?? '');
    setCidade(item.cidade ?? '');
    setEstado(item.estado ?? 'RS');
    setSenha('');
    setErroForm(null);
    setModalAberto(true);
  }

  useEffect(() => {
    if (!state?.abrirModalNovo) return;

    const timer = window.setTimeout(() => {
      prepararNovoModal();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [state?.abrirModalNovo]);

  async function handleSalvarAssociado(e: React.FormEvent) {
    e.preventDefault();

    const nomeLimpo = nomeCompleto.trim();
    const cpfLimpo = cpf.replace(/\D/g, '');
    const emailLimpo = email.trim();
    const ufLimpa = estado.trim().toUpperCase();

    if (!nomeLimpo || !emailLimpo) {
      setErroForm('Preencha o nome completo e o e-mail.');
      return;
    }

    if (cpfLimpo.length !== 11) {
      setErroForm('Informe um CPF válido com 11 dígitos.');
      return;
    }

    setSalvando(true);
    setErroForm(null);

    try {
      if (editandoItem) {
        const payloadUpdate = {
          nomeCompleto: nomeLimpo,
          cpf: cpfLimpo,
          email: emailLimpo,
          telefone: telefone.trim() || undefined,
          dataNascimento: dataNascimento || undefined,
          endereco: endereco.trim() || undefined,
          cidade: cidade.trim() || undefined,
          estado: ufLimpa || undefined,
        };

        const atualizado = await requisitar<AssociadoApi>(
          `/associados/${editandoItem.id}`,
          {
            metodo: 'PATCH',
            corpo: payloadUpdate,
          },
        );

        setAssociados((anterior) =>
          anterior.map((item) =>
            item.id === editandoItem.id ? atualizado : item,
          ),
        );
        setModalAberto(false);
        mostrarPopup(`Dados de ${atualizado.nomeCompleto} atualizados.`);
      } else {
        if (!dataNascimento || !endereco.trim() || !cidade.trim() || !senha) {
          setErroForm(
            'Preencha data de nascimento, endereço, cidade e senha (mín. 8 caracteres, com letras e números).',
          );
          setSalvando(false);
          return;
        }

        const payloadCreate = {
          nomeCompleto: nomeLimpo,
          cpf: cpfLimpo,
          email: emailLimpo,
          telefone: telefone.trim() || undefined,
          dataNascimento,
          endereco: endereco.trim(),
          cidade: cidade.trim(),
          estado: ufLimpa || 'RS',
          senha,
        };

        const criado = await requisitar<AssociadoApi>('/associados', {
          metodo: 'POST',
          corpo: payloadCreate,
        });

        setAssociados((anterior) => [criado, ...anterior]);
        setModalAberto(false);
        mostrarPopup(`Associado ${criado.nomeCompleto} cadastrado.`);
      }
    } catch (excecao) {
      setErroForm(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível salvar o associado.',
      );
    } finally {
      setSalvando(false);
    }
  }

  async function handleAlternarStatus(item: AssociadoApi) {
    const vaiAtivar = item.situacao !== 'ATIVO';
    const rota = vaiAtivar
      ? `/associados/${item.id}/ativar`
      : `/associados/${item.id}/desativar`;

    setProcessandoId(item.id);
    try {
      const atualizado = await requisitar<AssociadoApi>(rota, {
        metodo: 'PATCH',
      });
      setAssociados((anterior) =>
        anterior.map((reg) => (reg.id === item.id ? atualizado : reg)),
      );
      mostrarPopup(
        `${atualizado.nomeCompleto} agora está ${rotuloSituacao(atualizado.situacao).toLowerCase()}.`,
      );
    } catch (excecao) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível alterar a situação do associado.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  const associadosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const cpfBusca = busca.replace(/\D/g, '');

    return associados.filter((item) => {
      const bateStatus =
        filtroStatus === 'Todos' || item.situacao === filtroStatus;

      const bateBusca =
        !termo ||
        item.nomeCompleto.toLowerCase().includes(termo) ||
        item.email.toLowerCase().includes(termo) ||
        (cpfBusca.length > 0 && item.cpf.includes(cpfBusca));

      return bateStatus && bateBusca;
    });
  }, [associados, busca, filtroStatus]);

  function renderStatusBadge(situacao: SituacaoApi) {
    if (situacao === 'ATIVO') {
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
          Ativo
        </span>
      );
    }

    if (situacao === 'PENDENTE' || situacao === 'EM_ANALISE') {
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-700">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
          {rotuloSituacao(situacao)}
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
              onClick={prepararNovoModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>+ Novo associado</span>
            </button>
          }
        />

        <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, e-mail ou CPF"
              aria-label="Buscar por nome, e-mail ou CPF"
              className="w-full h-10 px-3.5 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
            />
          </div>

          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value as FiltroStatus)}
            aria-label="Filtrar por situação"
            className="h-10 px-3.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-teal-dark focus:outline-none focus:border-teal-primary sm:w-36 cursor-pointer"
          >
            <option value="Todos">Todos</option>
            <option value="ATIVO">Ativo</option>
            <option value="EM_ANALISE">Em análise</option>
            <option value="PENDENTE">Pendente</option>
            <option value="INATIVO">Inativo</option>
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

          {carregando && (
            <p className="py-10 text-center text-xs text-slate-400">
              Carregando associados...
            </p>
          )}

          {!carregando && erroCarga && (
            <div
              role="alert"
              className="mt-5 flex items-center justify-between gap-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              <span>{erroCarga}</span>
              <button
                type="button"
                onClick={recarregarAssociados}
                className="font-semibold underline cursor-pointer"
              >
                Tentar novamente
              </button>
            </div>
          )}

          {!carregando && !erroCarga && (
            <div className="overflow-x-auto mt-5">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/80 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-400">
                    <th className="py-3 px-4 rounded-l-md">Associado</th>
                    <th className="py-3 px-4">Contato</th>
                    <th className="py-3 px-4">Localidade</th>
                    <th className="py-3 px-4">Cadastro</th>
                    <th className="py-3 px-4">Situação</th>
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
                    {associadosFiltrados.map((item) => {
                      const estaProcessando = processandoId === item.id;
                      const estaAtivo = item.situacao === 'ATIVO';

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/50">
                          <td className="py-4 px-4 align-top">
                            <span className="font-semibold text-teal-dark block">
                              {item.nomeCompleto}
                            </span>
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              {mascararCpf(item.cpf)}
                            </span>
                          </td>

                          <td className="py-4 px-4 align-top">
                            <span className="text-slate-600 block">
                              {item.email}
                            </span>
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              {item.telefone || 'Sem telefone'}
                            </span>
                          </td>

                          <td className="py-4 px-4 align-top text-slate-600 whitespace-nowrap">
                            {item.cidade}/{item.estado}
                          </td>

                          <td className="py-4 px-4 align-top text-slate-500 whitespace-nowrap">
                            {formatarData(item.createdAt)}
                          </td>

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            {renderStatusBadge(item.situacao)}
                          </td>

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <div className="flex items-center gap-3 text-[11px] font-medium">
                              <button
                                type="button"
                                disabled={estaProcessando}
                                onClick={() => abrirModalEditar(item)}
                                className="text-teal-primary hover:underline disabled:opacity-50 cursor-pointer"
                              >
                                Editar
                              </button>

                              <button
                                type="button"
                                disabled={estaProcessando}
                                onClick={() => handleAlternarStatus(item)}
                                className={
                                  estaAtivo
                                    ? 'text-rose-600 hover:underline disabled:opacity-50 cursor-pointer'
                                    : 'text-teal-primary hover:underline disabled:opacity-50 cursor-pointer'
                                }
                              >
                                {estaAtivo ? 'Inativar' : 'Ativar'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                )}
              </table>
            </div>
          )}
        </section>
      </div>

      {modalAberto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-associado"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Associação Exemplo / Associados
                </span>
                <h2
                  id="titulo-modal-associado"
                  className="text-base font-bold text-teal-dark mt-1"
                >
                  {editandoItem ? 'Editar associado' : 'Novo associado'}
                </h2>
              </div>

              <button
                type="button"
                disabled={salvando}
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
                  value={nomeCompleto}
                  onChange={(e) => {
                    setNomeCompleto(e.target.value);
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
                    placeholder="(51) 99999-0000"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

                <div>
                  <label
                    htmlFor="nascimento-associado"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Data de nascimento
                  </label>
                  <input
                    id="nascimento-associado"
                    type="date"
                    value={dataNascimento}
                    onChange={(e) => setDataNascimento(e.target.value)}
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="endereco-associado"
                  className="block text-[11px] font-semibold text-teal-dark mb-1"
                >
                  Endereço (rua e número)
                </label>
                <input
                  id="endereco-associado"
                  type="text"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua das Flores, 100"
                  className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="cidade-associado"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Cidade
                  </label>
                  <input
                    id="cidade-associado"
                    type="text"
                    value={cidade}
                    onChange={(e) => setCidade(e.target.value)}
                    placeholder="Charqueadas"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="estado-associado"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    UF
                  </label>
                  <input
                    id="estado-associado"
                    type="text"
                    maxLength={2}
                    value={estado}
                    onChange={(e) => setEstado(e.target.value.toUpperCase())}
                    placeholder="RS"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark uppercase focus:outline-none focus:border-teal-primary"
                  />
                </div>
              </div>

              {!editandoItem && (
                <div>
                  <label
                    htmlFor="senha-associado"
                    className="block text-[11px] font-semibold text-teal-dark mb-1"
                  >
                    Senha inicial
                  </label>
                  <input
                    id="senha-associado"
                    type="password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Mín. 8 caracteres, com letras e números"
                    className="w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary"
                  />
                </div>
              )}

              {erroForm && (
                <p className="text-[11px] font-medium text-rose-600">
                  {erroForm}
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={salvando}
                  onClick={() => setModalAberto(false)}
                  className="px-3.5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {salvando
                    ? 'Salvando...'
                    : editandoItem
                      ? 'Salvar alterações'
                      : 'Cadastrar'}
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