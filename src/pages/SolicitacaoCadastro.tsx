import React, { useState } from 'react';
import { cadastrarAssociado } from '../api/associados';
import { ErroApi } from '../api/cliente';
import type { DadosCadastro } from '../tipos/associado';

interface FormularioSolicitacao {
  nomeCompleto: string;
  cpf: string;
  telefone: string;
  dataNascimento: string;
  endereco: string;
  cidade: string;
  estado: string;
  aceitouTermos: boolean;
  email: string;
  senha: string;
}

const ESTADO_INICIAL: FormularioSolicitacao = {
  nomeCompleto: '',
  cpf: '',
  telefone: '',
  dataNascimento: '',
  endereco: '',
  cidade: '',
  estado: '',
  aceitouTermos: false,
  email: '',
  senha: '',
};

interface SolicitacaoCadastroProps {
  nomeAssociacao?: string;
  localAssociacao?: string;
  onVoltar?: () => void;
  onTrocarArea?: () => void;
  onSucesso?: () => void;
}

export function SolicitacaoCadastro({
  nomeAssociacao = 'Associação Exemplo',
  localAssociacao = 'Porto Alegre / RS',
  onVoltar,
  onTrocarArea,
  onSucesso,
}: SolicitacaoCadastroProps) {
  const [formData, setFormData] =
    useState<FormularioSolicitacao>(ESTADO_INICIAL);
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [sucessoEnvio, setSucessoEnvio] = useState(false);

  function atualizarCampo<K extends keyof FormularioSolicitacao>(
    campo: K,
    valor: FormularioSolicitacao[K],
  ) {
    setFormData((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));

    if (erroEnvio) {
      setErroEnvio(null);
    }

    if (sucessoEnvio) {
      setSucessoEnvio(false);
    }
  }

  async function lidarComEnvio(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!formData.aceitouTermos) {
      setErroEnvio('Você precisa aceitar os termos de uso e o regulamento.');
      return;
    }

    const cpfLimpo = formData.cpf.replace(/\D/g, '');
    const estadoLimpo = formData.estado.trim().toUpperCase();

    const payload: DadosCadastro = {
      nomeCompleto: formData.nomeCompleto.trim(),
      cpf: cpfLimpo,
      email: formData.email.trim(),
      telefone: formData.telefone.trim() || undefined,
      dataNascimento: formData.dataNascimento.trim(),
      endereco: formData.endereco.trim(),
      cidade: formData.cidade.trim(),
      estado: estadoLimpo,
      senha: formData.senha,
    };

    setEnviando(true);
    setErroEnvio(null);

    try {
      await cadastrarAssociado(payload);
      setSucessoEnvio(true);
      setFormData(ESTADO_INICIAL);
      onSucesso?.();
    } catch (excecao: unknown) {
      setErroEnvio(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível enviar sua solicitação.',
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <aside className="bg-[#062b30] text-white flex flex-col justify-between p-8 sm:p-12 lg:p-16">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-white/10 border border-white/15 flex items-center justify-center text-sm font-bold">
            AE
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold">{nomeAssociacao}</p>
            <p className="text-[10px] tracking-[0.18em] uppercase text-teal-200/75">
              Comunidade que transforma
            </p>
          </div>
        </div>

        <div className="my-12 max-w-md">
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-teal-300/80 mb-4">
            Gestão que aproxima
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold leading-[1.08] tracking-tight">
            Organização para quem faz a comunidade acontecer.
          </h1>
          <p className="mt-5 text-sm sm:text-base text-slate-300 leading-relaxed">
            Uma plataforma segura e flexível para associados, equipes e
            gestores trabalharem no mesmo ritmo.
          </p>
        </div>

        <div className="h-4" />
      </aside>

      <main className="bg-[#f4f6f6] flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-20">
        <div className="w-full max-w-xl mx-auto">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1f6f68] mb-2">
            Solicitação de associação
          </p>
          <h2 className="text-3xl font-bold text-[#102a2e]">
            Solicite sua associação
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            O cadastro será enviado diretamente para a {nomeAssociacao} e
            ficará pendente até a aprovação.
          </p>

          <div className="mt-6 rounded-lg bg-[#e6f3f1] border border-[#cde5e1] px-4 py-3 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#134e4a]">
              {nomeAssociacao}
            </span>
            <span className="text-[#2d6a64]">{localAssociacao}</span>
          </div>

          <form onSubmit={lidarComEnvio} className="mt-6 space-y-4">
            {erroEnvio && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {erroEnvio}
              </div>
            )}

            {sucessoEnvio && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
                Cadastro enviado com sucesso! Faça login e conclua o aceite do
                termo para finalizar.
              </div>
            )}

            <div>
              <label
                htmlFor="solicitacao-nome"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Nome completo
              </label>
              <input
                id="solicitacao-nome"
                type="text"
                required
                placeholder="Como você quer ser chamado"
                value={formData.nomeCompleto}
                onChange={(e) => atualizarCampo('nomeCompleto', e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0f6b62] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="solicitacao-cpf"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  CPF
                </label>
                <input
                  id="solicitacao-cpf"
                  type="text"
                  required
                  placeholder="000.000.000-00"
                  value={formData.cpf}
                  onChange={(e) => atualizarCampo('cpf', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0f6b62] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="solicitacao-telefone"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Telefone
                </label>
                <input
                  id="solicitacao-telefone"
                  type="text"
                  placeholder="(00) 00000-0000"
                  value={formData.telefone}
                  onChange={(e) => atualizarCampo('telefone', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0f6b62] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="solicitacao-nascimento"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Data de nascimento
                </label>
                <input
                  id="solicitacao-nascimento"
                  type="date"
                  required
                  value={formData.dataNascimento}
                  onChange={(e) =>
                    atualizarCampo('dataNascimento', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0f6b62] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="solicitacao-estado"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Estado (UF)
                </label>
                <input
                  id="solicitacao-estado"
                  type="text"
                  required
                  maxLength={2}
                  placeholder="RS"
                  value={formData.estado}
                  onChange={(e) => atualizarCampo('estado', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm uppercase text-slate-800 placeholder:text-slate-400 focus:border-[#0f6b62] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="solicitacao-endereco"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Endereço
                </label>
                <input
                  id="solicitacao-endereco"
                  type="text"
                  required
                  placeholder="Rua, número e complemento"
                  value={formData.endereco}
                  onChange={(e) => atualizarCampo('endereco', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0f6b62] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="solicitacao-cidade"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Cidade
                </label>
                <input
                  id="solicitacao-cidade"
                  type="text"
                  required
                  placeholder="Sua cidade"
                  value={formData.cidade}
                  onChange={(e) => atualizarCampo('cidade', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0f6b62] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 pt-1 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.aceitouTermos}
                onChange={(e) =>
                  atualizarCampo('aceitouTermos', e.target.checked)
                }
                className="h-4 w-4 rounded border-slate-300 text-[#0f6b62] focus:ring-[#0f6b62]"
              />
              <span>Li e aceito os termos de uso e o regulamento da associação.</span>
            </label>

            <div>
              <label
                htmlFor="solicitacao-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                E-mail
              </label>
              <input
                id="solicitacao-email"
                type="email"
                required
                placeholder="Digite seu e-mail"
                value={formData.email}
                onChange={(e) => atualizarCampo('email', e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0f6b62] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="solicitacao-senha"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Senha
              </label>
              <input
                id="solicitacao-senha"
                type="password"
                required
                placeholder="Digite sua senha"
                value={formData.senha}
                onChange={(e) => atualizarCampo('senha', e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0f6b62] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="mt-2 w-full rounded-lg bg-[#0d6b62] hover:bg-[#09554e] disabled:opacity-60 text-white text-sm font-semibold py-3 transition-colors cursor-pointer"
            >
              {enviando ? 'Enviando cadastro...' : 'Enviar cadastro para análise'}
            </button>

            <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
              <button
                type="button"
                onClick={onVoltar}
                className="hover:text-slate-800 transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={onTrocarArea}
                className="hover:text-slate-800 transition-colors cursor-pointer"
              >
                Trocar área
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}