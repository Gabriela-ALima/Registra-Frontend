export type Perfil = "COLABORADOR" | "ASSOCIADO";

export interface UsuarioLogado {
  id: number;
  email: string;
  perfil: Perfil;
  associadoId: number | null;
}

export interface RespostaLogin {
  accessToken: string;
  usuario: UsuarioLogado;
}

export interface DadosLogin {
  email: string;
  senha: string;
}