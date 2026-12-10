import { ErroApi, requisitar } from '../api/cliente';
import type { AssociadoConfirmadoItem } from '../pages/colaborador/components/modal/ModalConfirmadosEvento';
import type { EventoApi } from '../pages/colaborador/components/modal/ModalFormEvento';

function extrairArrayBruto(bruto: unknown): unknown[] {
  if (Array.isArray(bruto)) return bruto;
  if (typeof bruto !== 'object' || bruto === null) return [];
  const obj = bruto as Record<string, unknown>;
  const candidato =
    obj.confirmados ??
    obj.presencas ??
    obj.inscritos ??
    obj.associados ??
    obj.dados;
  return Array.isArray(candidato) ? candidato : [];
}

function mapearConfirmado(
  item: unknown,
  eventoId: number,
  indice: number,
): AssociadoConfirmadoItem {
  if (typeof item !== 'object' || item === null) {
    return { id: `${eventoId}-${indice}`, nomeCompleto: `Associado #${indice + 1}` };
  }
  const obj = item as Record<string, unknown>;
  const pessoa =
    typeof obj.associado === 'object' && obj.associado !== null
      ? (obj.associado as Record<string, unknown>)
      : typeof obj.usuario === 'object' && obj.usuario !== null
        ? (obj.usuario as Record<string, unknown>)
        : obj;

  return {
    id:
      (pessoa.id as string | number | undefined) ??
      (obj.associadoId as string | number | undefined) ??
      (obj.id as string | number | undefined) ??
      `${eventoId}-${indice}`,
    nomeCompleto:
      (pessoa.nomeCompleto as string | undefined) ??
      (pessoa.nome as string | undefined) ??
      (obj.nomeCompleto as string | undefined) ??
      (obj.nome as string | undefined) ??
      `Associado #${indice + 1}`,
    email:
      (pessoa.email as string | undefined) ?? (obj.email as string | undefined),
    cpf: (pessoa.cpf as string | undefined) ?? (obj.cpf as string | undefined),
    confirmadoEm:
      (obj.confirmadoEm as string | undefined) ??
      (obj.criadoEm as string | undefined) ??
      (obj.createdAt as string | undefined),
  };
}

export async function buscarAssociadosConfirmados(
  evento: EventoApi,
): Promise<AssociadoConfirmadoItem[]> {
  const rotas = [
    `/eventos/${evento.id}/presencas`,
    `/eventos/${evento.id}/confirmados`,
    `/eventos/${evento.id}/inscritos`,
    `/eventos/${evento.id}/participantes`,
  ];

  for (const rota of rotas) {
    try {
      const res = await requisitar<unknown>(rota);
      return extrairArrayBruto(res).map((item, i) =>
        mapearConfirmado(item, evento.id, i),
      );
    } catch (excecao) {
      if (
        excecao instanceof ErroApi &&
        (excecao.status === 404 || excecao.status === 405)
      ) {
        continue;
      }
      throw excecao;
    }
  }

  const embutidos =
    evento.confirmados ??
    evento.presencas ??
    (Array.isArray(evento.inscritos) ? evento.inscritos : []);

  return embutidos.map((item, i) => mapearConfirmado(item, evento.id, i));
}