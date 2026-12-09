export interface Servico {
  id: number;
  nome: string;
  descricao: string | null;
  local: string | null;
  capacidade: number | null;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DadosCriacaoServico {
  nome: string;
  descricao?: string | null;
  local?: string | null;
  capacidade?: number | null;
  ativo?: boolean;
}

export type DadosAtualizacaoServico = Partial<DadosCriacaoServico>;