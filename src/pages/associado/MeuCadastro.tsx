import React, { useMemo, useState } from 'react';
import {
  atualizarMeuCadastro,
  buscarMeuCadastro,
} from '../../api/associados';
import { ErroApi } from '../../api/cliente';
import { useCarregar } from '../../hooks/useCarregar';
import type {
  Associado,
  DadosAtualizacaoAssociado,
} from '../../tipos/associado';
import {
  formatarSituacao,
  normalizarDataInput,
} from '../../utils/formatadores';
import { SecaoAssociado } from './components/card/SecaoAssociado';
import { EstadoCarregamentoAssociado } from './components/estado/EstadoCarregamentoAssociado';
import { CampoFormulario } from './components/formulario/CampoFormulario';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';

interface FormularioMeuCadastro {
  nomeCompleto: string;
  email: string;
  telefone: string;
  cpf: string;
  dataNascimento: string;
  endereco: string;
  cidade: string;
  estado: string;
  situacao: string;
  cadastroConcluido: boolean;
}

type CampoEditavelChave =
  | 'nomeCompleto'
  | 'email'
  | 'telefone'
  | 'dataNascimento'
  | 'endereco'
  | 'cidade'
  | 'estado';

interface ConfigCampoCadastro {
  id: string;
  label: string;
  chave: CampoEditavelChave | 'cpf' | 'situacao' | 'termo';
  type?: string;
  required?: boolean;
  readOnly?: boolean;
  placeholder?: string;
}

const ESTADO_INICIAL: FormularioMeuCadastro = {
  nomeCompleto: '',
  email: '',
  telefone: '',
  cpf: '',
  dataNascimento: '',
  endereco: '',
  cidade: '',
  estado: '',
  situacao: '',
  cadastroConcluido: false,
};

const CONFIG_CAMPOS: ConfigCampoCadastro[] = [
  {
    id: 'nome-completo',
    label: 'Nome completo',
    chave: 'nomeCompleto',
    required: true,
  },
  {
    id: 'email-cadastro',
    label: 'E-mail',
    chave: 'email',
    type: 'email',
    required: true,
  },
  {
    id: 'telefone-cadastro',
    label: 'Telefone',
    chave: 'telefone',
  },
  {
    id: 'data-nascimento-cadastro',
    label: 'Data de nascimento (AAAA-MM-DD)',
    chave: 'dataNascimento',
    required: true,
    placeholder: '1990-05-20',
  },
  {
    id: 'cpf-cadastro',
    label: 'CPF',
    chave: 'cpf',
    readOnly: true,
  },
  {
    id: 'situacao-cadastro',
    label: 'Situação',
    chave: 'situacao',
    readOnly: true,
  },
  {
    id: 'endereco-cadastro',
    label: 'Endereço',
    chave: 'endereco',
    required: true,
  },
  {
    id: 'cidade-cadastro',
    label: 'Cidade',
    chave: 'cidade',
    required: true,
  },
  {
    id: 'estado-cadastro',
    label: 'Estado (UF)',
    chave: 'estado',
    required: true,
  },
  {
    id: 'termo-concluido-cadastro',
    label: 'Aceite do termo',
    chave: 'termo',
    readOnly: true,
  },
];

function mapearAssociadoParaFormulario(
  associado: Associado,
): FormularioMeuCadastro {
  return {
    nomeCompleto: associado.nomeCompleto,
    email: associado.email,
    telefone: associado.telefone ?? '',
    cpf: associado.cpf,
    dataNascimento: normalizarDataInput(associado.dataNascimento),
    endereco: associado.endereco,
    cidade: associado.cidade,
    estado: associado.estado,
    situacao: associado.situacao,
    cadastroConcluido: associado.cadastroConcluido,
  };
}

export function MeuCadastro() {
  const {
    dados: associado,
    erro: erroCarregamento,
    carregando: carregandoCadastro,
    recarregar,
  } = useCarregar(buscarMeuCadastro);

  const [rascunho, setRascunho] = useState<Partial<FormularioMeuCadastro>>({});
  const [salvando, setSalvando] = useState(false);
  const [salvoComSucesso, setSalvoComSucesso] = useState(false);
  const [erroSalvar, setErroSalvar] = useState<string | null>(null);

  const formData: FormularioMeuCadastro = useMemo(() => {
    const base = associado
      ? mapearAssociadoParaFormulario(associado)
      : ESTADO_INICIAL;
    return { ...base, ...rascunho };
  }, [associado, rascunho]);

  function atualizarCampo(campo: CampoEditavelChave, valor: string) {
    setRascunho((anterior) => ({ ...anterior, [campo]: valor }));
    if (salvoComSucesso) setSalvoComSucesso(false);
    if (erroSalvar) setErroSalvar(null);
  }

  function obterValorCampo(chave: ConfigCampoCadastro['chave']): string {
    switch (chave) {
      case 'situacao':
        return formatarSituacao(formData.situacao);
      case 'termo':
        return formData.cadastroConcluido ? 'Concluído' : 'Pendente';
      default:
        return formData[chave];
    }
  }

  async function lidarComSalvar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setSalvando(true);
    setSalvoComSucesso(false);
    setErroSalvar(null);

    const payload: DadosAtualizacaoAssociado = {
      nomeCompleto: formData.nomeCompleto.trim(),
      email: formData.email.trim(),
      telefone: formData.telefone.trim() || undefined,
      dataNascimento: formData.dataNascimento.trim(),
      endereco: formData.endereco.trim(),
      cidade: formData.cidade.trim(),
      estado: formData.estado.trim().toUpperCase(),
    };

    try {
      await atualizarMeuCadastro(payload);
      setRascunho({});
      recarregar();
      setSalvoComSucesso(true);
    } catch (excecao: unknown) {
      setErroSalvar(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível salvar as alterações.',
      );
    } finally {
      setSalvando(false);
    }
  }

  const bloquearEnvio =
    salvando || carregandoCadastro || Boolean(erroCarregamento);
  const exibirCampos = !carregandoCadastro && !erroCarregamento;

  return (
    <form onSubmit={lidarComSalvar}>
      <NavbarAssociado
        breadcrumb="Associação / Meu cadastro"
        titulo="Meu cadastro"
        subtitulo="Mantenha seus dados atualizados para facilitar o contato com a associação."
        acao={
          <>
            {salvoComSucesso && (
              <span className="text-xs font-medium text-teal-primary">
                Alterações salvas
              </span>
            )}

            <button
              type="submit"
              disabled={bloquearEnvio}
              className="inline-flex items-center gap-2 bg-teal-primary hover:bg-teal-hover disabled:opacity-60 text-white text-xs font-semibold px-4 py-2.5 rounded-md transition-colors cursor-pointer"
            >
              <span aria-hidden="true">✓</span>
              <span>{salvando ? 'Salvando...' : 'Salvar alterações'}</span>
            </button>
          </>
        }
      />

      <EstadoCarregamentoAssociado
        carregando={carregandoCadastro}
        erro={erroCarregamento}
        mensagemCarregando="Carregando cadastro..."
        onTentarNovamente={recarregar}
      />

      {exibirCampos && (
        <SecaoAssociado className="sm:p-8 mt-7">
          <h2 className="text-sm font-bold text-teal-dark mb-6">
            Dados pessoais
          </h2>

          {erroSalvar && (
            <p className="text-sm text-red-600 mb-5">{erroSalvar}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            {CONFIG_CAMPOS.map((campo) => (
              <CampoFormulario
                key={campo.id}
                id={campo.id}
                label={campo.label}
                type={campo.type}
                required={campo.required}
                readOnly={campo.readOnly}
                placeholder={campo.placeholder}
                value={obterValorCampo(campo.chave)}
                onChange={
                  campo.readOnly
                    ? undefined
                    : (valor) =>
                        atualizarCampo(
                          campo.chave as CampoEditavelChave,
                          valor,
                        )
                }
              />
            ))}
          </div>
        </SecaoAssociado>
      )}
    </form>
  );
}