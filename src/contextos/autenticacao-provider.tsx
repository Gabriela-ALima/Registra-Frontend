import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  EVENTO_SESSAO_EXPIRADA,
  lerToken,
  removerToken,
  requisitar,
  salvarToken,
} from "../api/cliente";
import type {
  DadosLogin,
  RespostaLogin,
  UsuarioLogado,
} from "../tipos/autenticacao";
import { AutenticacaoContexto } from "./autenticacao-contexto";
import type { ValorAutenticacao } from "./autenticacao-contexto";

export function AutenticacaoProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null);
  const [carregando, setCarregando] = useState<boolean>(
    () => lerToken() !== null,
  );

  useEffect(() => {
    if (lerToken() === null) return;

    let ativo = true;

    requisitar<UsuarioLogado>("/auth/perfil")
      .then((dados) => {
        if (ativo) setUsuario(dados);
      })
      .catch(() => undefined)
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    const aoExpirar = () => setUsuario(null);

    window.addEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
    return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
  }, []);

  const entrar = useCallback(async (dados: DadosLogin) => {
    const resposta = await requisitar<RespostaLogin>("/auth/login", {
      metodo: "POST",
      corpo: dados,
      autenticado: false,
    });

    salvarToken(resposta.accessToken);
    setUsuario(resposta.usuario);

    return resposta.usuario;
  }, []);

  const sair = useCallback(() => {
    removerToken();
    setUsuario(null);
  }, []);

  const valor = useMemo<ValorAutenticacao>(
    () => ({ usuario, carregando, entrar, sair }),
    [usuario, carregando, entrar, sair],
  );

  return (
    <AutenticacaoContexto.Provider value={valor}>
      {children}
    </AutenticacaoContexto.Provider>
  );
}