export interface TermoVigente {
  id: number;
  versao: string;
  conteudo: string;
  vigente: boolean;
  criadoEm: string;
}

export interface AceitarTermoPayload {
  versao: string;
}

export interface TermoAceiteRegistro {
  id: number;
  aceitoEm: string;
}