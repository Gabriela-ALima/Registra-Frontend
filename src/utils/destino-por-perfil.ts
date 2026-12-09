import type { Perfil } from "../tipos/autenticacao";

export function destinoPorPerfil(perfil: Perfil): string {
  return perfil === "COLABORADOR"
    ? "/colaborador/visao-geral"
    : "/associado/painel";
}