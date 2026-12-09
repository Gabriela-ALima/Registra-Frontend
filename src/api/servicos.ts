import { requisitar } from './cliente';
import type {
  DadosAtualizacaoServico,
  DadosCriacaoServico,
  Servico,
} from '../tipos/servico';

export function listarServicos(): Promise<Servico[]> {
  return requisitar<Servico[]>('/servicos');
}

export function buscarServicoPorId(id: number): Promise<Servico> {
  return requisitar<Servico>(`/servicos/${id}`);
}

export function criarServico(payload: DadosCriacaoServico): Promise<Servico> {
  return requisitar<Servico>('/servicos', {
    metodo: 'POST',
    corpo: payload,
  });
}

export function atualizarServico(
  id: number,
  payload: DadosAtualizacaoServico,
): Promise<Servico> {
  return requisitar<Servico>(`/servicos/${id}`, {
    metodo: 'PATCH',
    corpo: payload,
  });
}

export function removerServico(id: number): Promise<void> {
  return requisitar<void>(`/servicos/${id}`, {
    metodo: 'DELETE',
  });
}