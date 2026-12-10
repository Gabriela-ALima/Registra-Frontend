import { ErroApi, requisitar } from './cliente';
import type {
  DadosAtualizacaoEvento,
  DadosCriacaoEvento,
  Evento,
} from '../tipos/evento';

export function listarEventos(): Promise<Evento[]> {
  return requisitar<Evento[]>('/eventos');
}

export function buscarEventoPorId(id: number): Promise<Evento> {
  return requisitar<Evento>(`/eventos/${id}`);
}

export function criarEvento(payload: DadosCriacaoEvento): Promise<Evento> {
  return requisitar<Evento>('/eventos', {
    metodo: 'POST',
    corpo: payload,
  });
}

export function atualizarEvento(
  id: number,
  payload: DadosAtualizacaoEvento,
): Promise<Evento> {
  return requisitar<Evento>(`/eventos/${id}`, {
    metodo: 'PATCH',
    corpo: payload,
  });
}

export function removerEvento(id: number): Promise<void> {
  return requisitar<void>(`/eventos/${id}`, {
    metodo: 'DELETE',
  });
}

export async function alterarPresencaEvento(
  eventoId: number,
  acao: 'confirmar' | 'cancelar',
): Promise<void> {
  const rotasConfirmar: Array<{
    caminho: string;
    metodo: 'POST' | 'PATCH';
  }> = [
    { caminho: `/eventos/${eventoId}/confirmar-presenca`, metodo: 'POST' },
    { caminho: `/eventos/${eventoId}/confirmar-presenca`, metodo: 'PATCH' },
    { caminho: `/eventos/${eventoId}/presenca`, metodo: 'POST' },
    { caminho: `/eventos/${eventoId}/inscrever`, metodo: 'POST' },
  ];

  const rotasCancelar: Array<{
    caminho: string;
    metodo: 'DELETE' | 'POST' | 'PATCH';
  }> = [
    { caminho: `/eventos/${eventoId}/cancelar-presenca`, metodo: 'POST' },
    { caminho: `/eventos/${eventoId}/cancelar-presenca`, metodo: 'PATCH' },
    { caminho: `/eventos/${eventoId}/presenca`, metodo: 'DELETE' },
    { caminho: `/eventos/${eventoId}/inscrever`, metodo: 'DELETE' },
  ];

  const candidatos = acao === 'confirmar' ? rotasConfirmar : rotasCancelar;
  let ultimoErro: unknown = null;

  for (const rota of candidatos) {
    try {
      await requisitar<unknown>(rota.caminho, { metodo: rota.metodo });
      return;
    } catch (excecao) {
      ultimoErro = excecao;
      if (
        excecao instanceof ErroApi &&
        (excecao.status === 404 || excecao.status === 405)
      ) {
        continue;
      }
      throw excecao;
    }
  }

  throw (
    ultimoErro ?? new ErroApi(400, ['Não foi possível atualizar a presença.'])
  );
}