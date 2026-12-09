import { createContext, useContext } from "react";
import type { DadosLogin, UsuarioLogado } from "../tipos/autenticacao";

export interface ValorAutenticacao {
  usuario: UsuarioLogado | null;
  carregando: boolean;
  entrar: (dados: DadosLogin) => Promise<UsuarioLogado>;
  sair: () => void;
}

export const AutenticacaoContexto = createContext<ValorAutenticacao | null>(
  null,
);

export function useAutenticacao(): ValorAutenticacao {
  const valor = useContext(AutenticacaoContexto);

  if (!valor) {
    throw new Error(
      "useAutenticacao precisa ser usado dentro do AutenticacaoProvider",
    );
  }

  return valor;
}