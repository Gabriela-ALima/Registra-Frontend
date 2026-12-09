import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ErroApi } from "../api/cliente";
import { useAutenticacao } from "../contextos/autenticacao-contexto";
import type { DadosLogin, Perfil } from "../tipos/autenticacao";
import { destinoPorPerfil } from "../utils/destino-por-perfil";

export function useEntrar(perfilEsperado: Perfil) {
  const { entrar, sair } = useAutenticacao();
  const navegar = useNavigate();
  const local = useLocation();

  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function enviar(dados: DadosLogin): Promise<void> {
    setErro(null);
    setCarregando(true);

    try {
      const usuario = await entrar(dados);

      if (usuario.perfil !== perfilEsperado) {
        sair();
        setErro(
          perfilEsperado === "COLABORADOR"
            ? "Esta conta não é de colaborador. Use a Área do Associado."
            : "Esta conta é de colaborador. Use o acesso de Administrador.",
        );
        return;
      }

      const areaPermitida =
        perfilEsperado === "COLABORADOR" ? "/colaborador" : "/associado";
      const paginaAnterior = (local.state as { de?: string } | null)?.de;

      navegar(
        paginaAnterior?.startsWith(areaPermitida)
          ? paginaAnterior
          : destinoPorPerfil(usuario.perfil),
        { replace: true },
      );
    } catch (excecao) {
      setErro(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(" ")
          : "Não foi possível entrar. Tente novamente.",
      );
    } finally {
      setCarregando(false);
    }
  }

  return { enviar, erro, carregando };
}