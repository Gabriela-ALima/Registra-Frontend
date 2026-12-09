const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const formatadorDataHora = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

const MESES = [
  "JAN",
  "FEV",
  "MAR",
  "ABR",
  "MAI",
  "JUN",
  "JUL",
  "AGO",
  "SET",
  "OUT",
  "NOV",
  "DEZ",
];

export function formatarMoeda(valor: number | string): string {
  return formatadorMoeda.format(Number(valor));
}

export function formatarData(data: string): string {
  const [ano, mes, dia] = data.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

export function formatarDataCurta(data: string): string {
  const [, mes, dia] = data.slice(0, 10).split("-");
  return `${dia} ${MESES[Number(mes) - 1]}`;
}

export function formatarHorario(horario: string): string {
  return horario.slice(0, 5);
}

export function formatarDataHora(dataIso: string): string {
  return formatadorDataHora.format(new Date(dataIso));
}

export function formatarCpf(cpf: string): string {
  return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}