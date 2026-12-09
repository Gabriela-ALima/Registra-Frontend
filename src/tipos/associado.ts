export type SituacaoAssociado = "ATIVO" | "INATIVO";

export interface Associado {
  id: number;
  nomeCompleto: string;
  cpf: string;
  email: string;
  telefone: string | null;
  dataNascimento: string;
  endereco: string;
  cidade: string;
  estado: string;
  situacao: SituacaoAssociado;
  cadastroConcluido: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DadosCadastro {
  nomeCompleto: string;
  cpf: string;
  email: string;
  telefone?: string;
  dataNascimento: string;
  endereco: string;
  cidade: string;
  estado: string;
  senha: string;
}

export type DadosAtualizacaoAssociado = Partial<
  Omit<DadosCadastro, "senha">
>;