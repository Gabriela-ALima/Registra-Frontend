export type SituacaoEvento = 'ATIVO' | 'CANCELADO' | 'ENCERRADO';

export interface Evento {
  id: number;
  titulo: string;
  descricao: string | null;
  data: string;
  horario: string;
  local: string;
  capacidadeMaxima: number | null;
  situacao: SituacaoEvento;
  criadoEm: string;
  atualizadoEm: string;
}

export interface DadosCriacaoEvento {
  titulo: string;
  descricao?: string;
  data: string;
  horario: string;
  local: string;
  capacidadeMaxima?: number;
}

export type DadosAtualizacaoEvento = Partial<DadosCriacaoEvento> & {
  situacao?: SituacaoEvento;
};