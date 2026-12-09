import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface LayoutLoginAmbienteProps {
  breadcrumb: string;
  titulo: string;
  subtitulo?: string;
  onEntrar: (dados: { email: string; senha: string }) => void | Promise<void>;
  erro?: string | null;
  carregando?: boolean;
  rodapeExtra?: React.ReactNode;
  linkInferiorTexto?: string;
  linkInferiorRota?: string;
}

export function LayoutLoginAmbiente({
  breadcrumb,
  titulo,
  subtitulo = 'Informe seu e-mail e senha para acessar este ambiente.',
  onEntrar,
  erro = null,
  carregando = false,
  rodapeExtra,
  linkInferiorTexto = 'Administrador da Associação',
  linkInferiorRota = '/login-colaborador',
}: LayoutLoginAmbienteProps) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  function lidarComEnvio(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    void onEntrar({ email, senha });
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <aside className="relative bg-teal-dark text-white p-8 md:p-14 flex flex-col justify-between overflow-hidden min-h-[320px] lg:min-h-screen">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-teal-primary/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-0 w-80 h-80 rounded-full bg-sky-700/15 blur-3xl"
        />

        <Link
          to="/"
          className="relative z-10 inline-flex items-center gap-3 w-fit"
        >
          <div className="w-9 h-9 rounded-lg bg-white text-teal-dark flex items-center justify-center font-bold text-sm shadow-sm">
            A
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-white text-sm leading-tight">
              Associação Exemplo
            </span>
            <span className="text-[9px] tracking-[0.18em] uppercase text-slate-300">
              Comunidade que transforma
            </span>
          </div>
        </Link>

        <div className="relative z-10 my-12 lg:my-0 max-w-md">
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-emerald-300/80 block mb-4">
            Gestão que aproxima
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.12] tracking-tight">
            Organização para quem faz a comunidade acontecer.
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-5 max-w-sm">
            Uma plataforma segura e flexível para associados, equipes e gestores
            trabalharem no mesmo ritmo.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute bottom-16 right-16 opacity-35"
        >
          <div className="relative w-28 h-28">
            <div className="absolute inset-4 bg-white/15 rotate-6 rounded-sm" />
            <span className="absolute top-2 left-5 w-3 h-3 rounded bg-white/40 ring-4 ring-white/10" />
            <span className="absolute top-12 -left-4 w-3 h-3 rounded bg-teal-primary/60 ring-4 ring-white/10" />
            <span className="absolute top-14 right-1 w-2.5 h-2.5 rounded bg-teal-primary/70 ring-4 ring-white/10" />
            <span className="absolute bottom-1 left-3 w-3 h-3 rounded bg-white/50 ring-4 ring-white/10" />
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 112 112">
              <line
                x1="24"
                y1="14"
                x2="-8"
                y2="54"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1"
              />
            </svg>
          </div>
        </div>

        <div className="relative z-10 text-[11px] text-slate-400">
          Ambiente protegido • Acesso individual
        </div>
      </aside>

      <main className="bg-[#F4F5F6] flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-teal-primary block mb-1.5">
            {breadcrumb}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-teal-dark tracking-tight">
            {titulo}
          </h2>
          <p className="text-xs text-slate-500 mt-1.5">{subtitulo}</p>

          <form onSubmit={lidarComEnvio} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="email-login"
                className="block text-[11px] font-semibold text-teal-dark mb-1.5"
              >
                E-mail
              </label>
              <input
                id="email-login"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Digite seu e-mail"
                className="w-full h-10 px-3.5 rounded-md bg-white border border-slate-200 text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary focus:ring-1 focus:ring-teal-primary transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="senha-login"
                className="block text-[11px] font-semibold text-teal-dark mb-1.5"
              >
                Senha
              </label>
              <input
                id="senha-login"
                type="password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite sua senha"
                className="w-full h-10 px-3.5 rounded-md bg-white border border-slate-200 text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary focus:ring-1 focus:ring-teal-primary transition-colors"
              />
            </div>

            {erro && (
              <p
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700"
              >
                {erro}
              </p>
            )}

            <button
              type="submit"
              disabled={carregando}
              className="w-full h-10 bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold rounded-md transition-colors cursor-pointer mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {carregando ? 'Entrando...' : 'Entrar no ambiente'}
            </button>
          </form>

          {rodapeExtra}

          <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between text-[11px]">
            <Link
              to="/recuperar-senha"
              className="font-semibold text-teal-primary hover:underline"
            >
              Esqueci minha senha
            </Link>
            <Link
              to="/"
              className="font-medium text-slate-500 hover:text-teal-dark transition-colors"
            >
              Trocar área
            </Link>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200/70 text-center">
            <Link
              to={linkInferiorRota}
              className="text-[11px] text-slate-400 hover:text-teal-dark transition-colors"
            >
              {linkInferiorTexto}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}