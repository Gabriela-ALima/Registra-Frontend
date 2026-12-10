import { useState, type FormEvent } from 'react';
import { ErroApi, requisitar } from '../../../../api/cliente';

export type SituacaoApi = 'ATIVO' | 'INATIVO' | 'PENDENTE' | 'EM_ANALISE';

export interface AssociadoApi {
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

interface ModalFormAssociadoProps {
  editandoItem: AssociadoApi | null;
  onFechar: () => void;
  onSalvo: (associado: AssociadoApi, modo: 'criar' | 'editar') => void;
}

export function ModalFormAssociado({
  editandoItem,
  onFechar,
  onSalvo,
}: ModalFormAssociadoProps) {
  const [nomeCompleto, setNomeCompleto] = useState(
    editandoItem?.nomeCompleto ?? '',
  );
  const [cpf, setCpf] = useState(editandoItem?.cpf ?? '');
  const [email, setEmail] = useState(editandoItem?.email ?? '');
  const [telefone, setTelefone] = useState(editandoItem?.telefone ?? '');
  const [dataNascimento, setDataNascimento] = useState(
    editandoItem?.dataNascimento ? editandoItem.dataNascimento.slice(0, 10) : '',
  );
  const [endereco, setEndereco] = useState(editandoItem?.endereco ?? '');
  const [cidade, setCidade] = useState(editandoItem?.cidade ?? '');
  const [estado, setEstado] = useState(editandoItem?.estado ?? 'RS');
  const [senha, setSenha] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erroForm, setErroForm] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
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
        const atualizado = await requisitar<AssociadoApi>(
          `/associados/${editandoItem.id}`,
          {
            metodo: 'PATCH',
            corpo: {
              nomeCompleto: nomeLimpo,
              cpf: cpfLimpo,
              email: emailLimpo,
              telefone: telefone.trim() || undefined,
              dataNascimento: dataNascimento || undefined,
              endereco: endereco.trim() || undefined,
              cidade: cidade.trim() || undefined,
              estado: ufLimpa || undefined,
            },
          },
        );
        onSalvo(atualizado, 'editar');
      } else {
        if (!dataNascimento || !endereco.trim() || !cidade.trim() || !senha) {
          setErroForm(
            'Preencha data de nascimento, endereço, cidade e senha (mín. 8 caracteres, com letras e números).',
          );
          setSalvando(false);
          return;
        }

        const criado = await requisitar<AssociadoApi>('/associados', {
          metodo: 'POST',
          corpo: {
            nomeCompleto: nomeLimpo,
            cpf: cpfLimpo,
            email: emailLimpo,
            telefone: telefone.trim() || undefined,
            dataNascimento,
            endereco: endereco.trim(),
            cidade: cidade.trim(),
            estado: ufLimpa || 'RS',
            senha,
          },
        });
        onSalvo(criado, 'criar');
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

  return (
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
            onClick={onFechar}
            aria-label="Fechar modal"
            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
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
            <p className="text-[11px] font-medium text-rose-600">{erroForm}</p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={salvando}
              onClick={onFechar}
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
  );
}