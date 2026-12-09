import { requisitar } from './cliente';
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