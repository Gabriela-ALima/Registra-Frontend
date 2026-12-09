import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cadastrarAssociado } from '../../api/associados';
import { ErroApi } from '../../api/cliente';
import { useAutenticacao } from '../../contextos/autenticacao-contexto';
import { CampoFormulario } from '../associado/components/formulario/CampoFormulario';

interface DadosFormulario {
  nomeCompleto: string;
  cpf: string;
  email: string;
  telefone: string;
  dataNascimento: string;
  endereco: string;
  cidade: string;
  estado: string;
  senha: string;
  confirmarSenha: string;
}

const FORMULARIO_VAZIO: DadosFormulario = {
  nomeCompleto: '',
  cpf: '',
  email: '',
  telefone: '',
  dataNascimento: '',
  endereco: '',
  cidade: '',
  estado: '',
  senha: '',
  confirmarSenha: '',
};

export function Cadastro() {
  const navegar = useNavigate();
  const { entrar } = useAutenticacao();

  const [formData, setFormData] = useState<DadosFormulario>(FORMULARIO_VAZIO);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  function atualizarCampo(campo: keyof DadosFormulario, valor: string) {
    setFormData((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  }

  async function lidarComEnvio(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);

    if (formData.senha !== formData.confirmarSenha) {
      setErro('As senhas não conferem.');
      return;
    }

    setEnviando(true);

    try {
      await cadastrarAssociado({
        nomeCompleto: formData.nomeCompleto,
        cpf: formData.cpf,
        email: formData.email,
        telefone: formData.telefone.trim() || undefined,
        dataNascimento: formData.dataNascimento,
        endereco: formData.endereco,
        cidade: formData.cidade,
        estado: formData.estado,
        senha: formData.senha,
      });
    } catch (excecao) {
      setErro(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível concluir o cadastro. Tente novamente.',
      );
      setEnviando(false);
      return;
    }

    try {
      await entrar({ email: formData.email, senha: formData.senha });
      navegar('/associado/cadastro', { replace: true });
    } catch {
      navegar('/login-associado', { replace: true });
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-14">
      <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-teal-primary block mb-2">
        Associe-se
      </span>
      <h1 className="text-3xl font-bold text-teal-dark leading-tight tracking-tight">
        Faça parte da nossa associação
      </h1>
      <p className="text-xs text-slate-500 mt-2 max-w-md">
        Preencha seus dados para criar o cadastro e a sua conta de acesso. Depois
        do cadastro, você lê e aceita o termo de associação para concluí-lo.
      </p>

      <form
        onSubmit={(evento) => void lidarComEnvio(evento)}
        className="bg-white rounded-lg border border-slate-200/80 p-6 sm:p-8 mt-8"
      >
        <h2 className="text-sm font-bold text-teal-dark mb-6">
          Dados pessoais
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <CampoFormulario
            id="cadastro-nome"
            label="Nome completo"
            required
            value={formData.nomeCompleto}
            onChange={(valor) => atualizarCampo('nomeCompleto', valor)}
            className="md:col-span-2"
          />

          <CampoFormulario
            id="cadastro-cpf"
            label="CPF"
            required
            placeholder="000.000.000-00"
            value={formData.cpf}
            onChange={(valor) => atualizarCampo('cpf', valor)}
          />

          <CampoFormulario
            id="cadastro-nascimento"
            label="Data de nascimento"
            type="date"
            required
            value={formData.dataNascimento}
            onChange={(valor) => atualizarCampo('dataNascimento', valor)}
          />

          <CampoFormulario
            id="cadastro-email"
            label="E-mail"
            type="email"
            required
            placeholder="Também será o seu login"
            value={formData.email}
            onChange={(valor) => atualizarCampo('email', valor)}
          />

          <CampoFormulario
            id="cadastro-telefone"
            label="Telefone (opcional)"
            placeholder="(00) 00000-0000"
            value={formData.telefone}
            onChange={(valor) => atualizarCampo('telefone', valor)}
          />

          <CampoFormulario
            id="cadastro-endereco"
            label="Endereço"
            required
            placeholder="Rua e número"
            value={formData.endereco}
            onChange={(valor) => atualizarCampo('endereco', valor)}
            className="md:col-span-2"
          />

          <CampoFormulario
            id="cadastro-cidade"
            label="Cidade"
            required
            value={formData.cidade}
            onChange={(valor) => atualizarCampo('cidade', valor)}
          />

          <CampoFormulario
            id="cadastro-estado"
            label="Estado (sigla)"
            required
            placeholder="RS"
            value={formData.estado}
            onChange={(valor) => atualizarCampo('estado', valor)}
          />
        </div>

        <h2 className="text-sm font-bold text-teal-dark mt-8 mb-1">
          Senha de acesso
        </h2>
        <p className="text-[11px] text-slate-400 mb-5">
          De 8 a 72 caracteres, com letras e números.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <CampoFormulario
            id="cadastro-senha"
            label="Senha"
            type="password"
            required
            value={formData.senha}
            onChange={(valor) => atualizarCampo('senha', valor)}
          />

          <CampoFormulario
            id="cadastro-confirmar-senha"
            label="Confirmar senha"
            type="password"
            required
            value={formData.confirmarSenha}
            onChange={(valor) => atualizarCampo('confirmarSenha', valor)}
          />
        </div>

        {erro && (
          <p
            role="alert"
            className="mt-6 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700"
          >
            {erro}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="mt-6 w-full h-10 bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold rounded-md transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {enviando ? 'Criando seu cadastro...' : 'Criar cadastro'}
        </button>

        <p className="text-[11px] text-slate-500 text-center mt-4">
          Já é associado?{' '}
          <Link
            to="/login-associado"
            className="font-semibold text-teal-primary hover:underline"
          >
            Entrar
          </Link>
        </p>
      </form>
    </div>
  );
}