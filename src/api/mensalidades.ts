import {
  ErroApi,
  EVENTO_SESSAO_EXPIRADA,
  lerToken,
  removerToken,
  requisitar,
} from './cliente';
import type {
  DadosAtualizacaoMensalidade,
  DadosCriacaoMensalidade,
  Mensalidade,
} from '../tipos/mensalidade';

const URL_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export function listarMensalidades(): Promise<Mensalidade[]> {
  return requisitar<Mensalidade[]>('/mensalidades');
}

export function buscarMensalidadePorId(id: number): Promise<Mensalidade> {
  return requisitar<Mensalidade>(`/mensalidades/${id}`);
}

export function criarMensalidade(
  payload: DadosCriacaoMensalidade,
): Promise<Mensalidade> {
  return requisitar<Mensalidade>('/mensalidades', {
    metodo: 'POST',
    corpo: payload,
  });
}

export function atualizarMensalidade(
  id: number,
  payload: DadosAtualizacaoMensalidade,
): Promise<Mensalidade> {
  return requisitar<Mensalidade>(`/mensalidades/${id}`, {
    metodo: 'PATCH',
    corpo: payload,
  });
}

export function pagarMensalidade(id: number): Promise<Mensalidade> {
  return requisitar<Mensalidade>(`/mensalidades/${id}/pagar`, {
    metodo: 'PATCH',
  });
}

export function excluirMensalidade(id: number): Promise<void> {
  return requisitar<void>(`/mensalidades/${id}`, {
    metodo: 'DELETE',
  });
}

export async function baixarBoletoMensalidade(id: number): Promise<void> {
  const cabecalhos: Record<string, string> = {};
  const token = lerToken();

  if (token) {
    cabecalhos.Authorization = `Bearer ${token}`;
  }

  let resposta: Response;

  try {
    resposta = await fetch(`${URL_BASE}/mensalidades/${id}/boleto`, {
      method: 'GET',
      headers: cabecalhos,
    });
  } catch {
    throw new ErroApi(0, ['Não foi possível conectar ao servidor.']);
  }

  if (!resposta.ok) {
    if (resposta.status === 401) {
      removerToken();
      window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
    }

    let mensagem = 'Não foi possível gerar o boleto.';
    try {
      const json = (await resposta.json()) as { message?: string | string[] };
      if (Array.isArray(json.message)) {
        mensagem = json.message.join(' ');
      } else if (typeof json.message === 'string') {
        mensagem = json.message;
      }
    } catch {
      // mantém mensagem padrão caso o corpo de erro não seja JSON
    }

    throw new ErroApi(resposta.status, [mensagem]);
  }

  const blob = await resposta.blob();
  const urlObjeto = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = urlObjeto;
  link.download = `mensalidade-${id}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(urlObjeto);
}