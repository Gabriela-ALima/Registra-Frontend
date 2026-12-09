import { requisitar } from './cliente';
import type {
  DadosAtualizacaoReserva,
  DadosCriacaoReserva,
  Reserva,
} from '../tipos/reserva';

export function listarReservas(): Promise<Reserva[]> {
  return requisitar<Reserva[]>('/reservas');
}

export function buscarReservaPorId(id: number): Promise<Reserva> {
  return requisitar<Reserva>(`/reservas/${id}`);
}

export function criarReserva(payload: DadosCriacaoReserva): Promise<Reserva> {
  return requisitar<Reserva>('/reservas', {
    metodo: 'POST',
    corpo: payload,
  });
}

export function atualizarReserva(
  id: number,
  payload: DadosAtualizacaoReserva,
): Promise<Reserva> {
  return requisitar<Reserva>(`/reservas/${id}`, {
    metodo: 'PATCH',
    corpo: payload,
  });
}

export function confirmarReserva(id: number): Promise<Reserva> {
  return requisitar<Reserva>(`/reservas/${id}/confirmar`, {
    metodo: 'PATCH',
  });
}

export function cancelarReserva(id: number): Promise<Reserva> {
  return requisitar<Reserva>(`/reservas/${id}`, {
    metodo: 'DELETE',
  });
}