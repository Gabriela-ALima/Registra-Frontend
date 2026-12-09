import type { Servico } from './servico';

export type SituacaoReserva = 'PENDENTE' | 'CONFIRMADA' | 'CANCELADA';

export interface AssociadoResumoReserva {
  id: number;
  nomeCompleto?: string;
}

export interface Reserva {
  id: number;
  servico: Servico;
  associado?: AssociadoResumoReserva;
  dataReserva: string;
  horario: string;
  observacao: string | null;
  situacao: SituacaoReserva;
  createdAt: string;
  updatedAt: string;
}

export interface DadosCriacaoReserva {
  servicoId: number;
  dataReserva: string;
  horario: string;
  observacao?: string | null;
}

export type DadosAtualizacaoReserva = Partial<DadosCriacaoReserva>;