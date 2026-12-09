import React, { useState } from 'react';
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
import { CampoFormulario } from './components/formulario/CampoFormulario';
import { FooterAssociado } from './components/footer/FooterAssocaido';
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

function normalizarDataInput(data: string): string {
  return data.slice(0, 10);
}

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

  const valoresBase: FormularioMeuCadastro = associado
    ? mapearAssociadoParaFormulario(associado)
    : ESTADO_INICIAL;

  const formData: FormularioMeuCadastro = {
    ...valoresBase,
    ...rascunho,
  };

  function atualizarCampo(
    campo: keyof FormularioMeuCadastro,
    valor: string | boolean,
  ) {
    setRascunho((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));

    if (salvoComSucesso) {
      setSalvoComSucesso(false);
    }

    if (erroSalvar) {
      setErroSalvar(null);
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

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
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
                disabled={
                  salvando || carregandoCadastro || Boolean(erroCarregamento)
                }
                className="inline-flex items-center gap-2 bg-teal-primary hover:bg-teal-hover disabled:opacity-60 text-white text-xs font-semibold px-4 py-2.5 rounded-md transition-colors cursor-pointer"
              >
                <span aria-hidden="true">✓</span>
                <span>{salvando ? 'Salvando...' : 'Salvar alterações'}</span>
              </button>
            </>
          }
        />

        <section className="bg-white rounded-lg border border-slate-200/80 p-6 sm:p-8 mt-7">
          <h2 className="text-sm font-bold text-teal-dark mb-6">
            Dados pessoais
          </h2>

          {carregandoCadastro && (
            <p className="text-sm text-slate-600">Carregando cadastro...</p>
          )}

          {erroCarregamento && !carregandoCadastro && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-red-600">{erroCarregamento}</p>
              <div>
                <button
                  type="button"
                  onClick={recarregar}
                  className="bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
                >
                  Tentar novamente
                </button>
              </div>
            </div>
          )}

          {!carregandoCadastro && !erroCarregamento && (
            <>
              {erroSalvar && (
                <p className="text-sm text-red-600 mb-5">{erroSalvar}</p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                <CampoFormulario
                  id="nome-completo"
                  label="Nome completo"
                  required
                  value={formData.nomeCompleto}
                  onChange={(valor) => atualizarCampo('nomeCompleto', valor)}
                />

                <CampoFormulario
                  id="email-cadastro"
                  label="E-mail"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(valor) => atualizarCampo('email', valor)}
                />

                <CampoFormulario
                  id="telefone-cadastro"
                  label="Telefone"
                  value={formData.telefone}
                  onChange={(valor) => atualizarCampo('telefone', valor)}
                />

                <CampoFormulario
                  id="data-nascimento-cadastro"
                  label="Data de nascimento (AAAA-MM-DD)"
                  required
                  placeholder="1990-05-20"
                  value={formData.dataNascimento}
                  onChange={(valor) => atualizarCampo('dataNascimento', valor)}
                />

                <CampoFormulario
                  id="cpf-cadastro"
                  label="CPF"
                  readOnly
                  value={formData.cpf}
                />

                <CampoFormulario
                  id="situacao-cadastro"
                  label="Situação"
                  readOnly
                  value={formData.situacao}
                />

                <CampoFormulario
                  id="endereco-cadastro"
                  label="Endereço"
                  required
                  value={formData.endereco}
                  onChange={(valor) => atualizarCampo('endereco', valor)}
                />

                <CampoFormulario
                  id="cidade-cadastro"
                  label="Cidade"
                  required
                  value={formData.cidade}
                  onChange={(valor) => atualizarCampo('cidade', valor)}
                />

                <CampoFormulario
                  id="estado-cadastro"
                  label="Estado (UF)"
                  required
                  value={formData.estado}
                  onChange={(valor) => atualizarCampo('estado', valor)}
                />

                <CampoFormulario
                  id="termo-concluido-cadastro"
                  label="Aceite do termo"
                  readOnly
                  value={
                    formData.cadastroConcluido ? 'Concluído' : 'Pendente'
                  }
                />
              </div>
            </>
          )}
        </section>
      </form>

      <FooterAssociado />
    </div>
  );
}