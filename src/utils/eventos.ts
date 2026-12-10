import type { Evento, SituacaoEvento } from '../tipos/evento';

export interface EventoAssociadoItem extends Evento {
  confirmado?: boolean;
  presencaConfirmada?: boolean;
  inscrito?: boolean;
  totalConfirmados?: number;
}

export function extrairDiaEMesCurto(dataIso: string): {
  dia: string;
  mesAno: string;
} {
  const parteData = dataIso.slice(0, 10);
  const partes = parteData.split('-');

  if (partes.length === 3) {
    const [ano, mes, dia] = partes;
    return {
      dia: dia.padStart(2, '0'),
      mesAno: `${mes.padStart(2, '0')}/${ano.slice(-2)}`,
    };
  }

  return { dia: '--', mesAno: '--/--' };
}

export function formatarHorarioCurto(horario: string): string {
  return horario.slice(0, 5);
}

export function classeSituacaoEvento(situacao: SituacaoEvento): string {
  switch (situacao) {
    case 'ATIVO':
      return 'text-teal-primary';
    case 'CANCELADO':
      return 'text-rose-600';
    case 'ENCERRADO':
      return 'text-slate-400';
  }
}

export function verificarPresencaConfirmada(
  evento: EventoAssociadoItem,
): boolean {
  return Boolean(
    evento.confirmado || evento.presencaConfirmada || evento.inscrito,
  );
}