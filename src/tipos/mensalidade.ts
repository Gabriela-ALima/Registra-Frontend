export type SituacaoMensalidade = 'PENDENTE' | 'PAGA' | 'VENCIDA';

export interface AssociadoResumoMensalidade {
  id: number;
  nomeCompleto: string;
  cpf?: string;
}

export interface Mensalidade {
  id: number;
  associado?: AssociadoResumoMensalidade;
  mesReferencia: string;
  valor: number | string;
  dataVencimento: string;
  dataPagamento: string | null;
  situacao: SituacaoMensalidade;
  observacao: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DadosCriacaoMensalidade {
  associadoId: number;
  mesReferencia: string;
  valor: number;
  dataVencimento: string;
  observacao?: string | null;
}

export type DadosAtualizacaoMensalidade = Partial<DadosCriacaoMensalidade>;