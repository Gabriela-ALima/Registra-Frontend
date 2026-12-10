export function formatarDataPtBr(dataIso?: string | null): string {
  if (!dataIso) {
    return '—';
  }

  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) {
    return dataIso.slice(0, 10);
  }

  return data.toLocaleDateString('pt-BR');
}

export function formatarSituacao(situacao?: string): string {
  if (!situacao) {
    return '—';
  }

  return situacao.charAt(0).toUpperCase() + situacao.slice(1).toLowerCase();
}

export function normalizarDataInput(data?: string): string {
  if (!data) {
    return '';
  }

  return data.slice(0, 10);
}

export function parseValorReais(valor: number | string): number {
  const numero = typeof valor === 'number' ? valor : Number(valor);
  return Number.isFinite(numero) ? numero : 0;
}

export function formatarMoedaBrl(valor: number | string): string {
  return parseValorReais(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatarMesReferencia(mesReferencia: string): string {
  const partes = mesReferencia.split('-');
  if (partes.length === 2) {
    const [ano, mes] = partes;
    return `${mes}/${ano}`;
  }
  return mesReferencia;
}

export function formatarHorarioCurto(horario: string): string {
  return horario.slice(0, 5);
}

export function formatarDataCurta(dataIso: string): string {
  const parte = normalizarDataInput(dataIso);
  const partes = parte.split('-');
  if (partes.length === 3) {
    const [, mes, dia] = partes;
    return `${dia}/${mes}`;
  }
  return parte;
}

export function formatarPlural(
  quantidade: number,
  singular: string,
  pluralTexto: string,
): string {
  return `${quantidade} ${quantidade === 1 ? singular : pluralTexto}`;
}

export function obterIniciais(nome: string, fallback = 'AS'): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return fallback;
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

export function mascararCpf(cpf: string): string {
  const digitos = cpf.replace(/\D/g, '');
  if (digitos.length !== 11) return cpf;
  return `***.${digitos.slice(3, 6)}.***-${digitos.slice(9, 11)}`;
}