import {
  EVENTO_SESSAO_EXPIRADA,
  lerToken,
  removerToken,
} from '../api/cliente';

function resolverUrlBaseApi(): string {
  const envUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
  return envUrl ? envUrl.replace(/\/+$/, '') : 'http://localhost:4000';
}

export async function baixarBoletoPdfColaborador(
  mensalidadeId: number,
  mesReferencia?: string,
): Promise<void> {
  const token = lerToken();
  if (!token) {
    throw new Error('Sessão sem token de autenticação. Faça login novamente.');
  }

  const resposta = await fetch(
    `${resolverUrlBaseApi()}/mensalidades/${mensalidadeId}/boleto`,
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!resposta.ok) {
    if (resposta.status === 401) {
      removerToken();
      window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
      throw new Error('Sessão expirada ou não autorizada (401).');
    }

    let detalheErro = `Erro ${resposta.status} ao baixar o boleto.`;
    try {
      const texto = await resposta.text();
      if (texto) {
        const parsed = JSON.parse(texto) as { message?: string | string[] };
        if (Array.isArray(parsed.message)) {
          detalheErro = parsed.message.join(' ');
        } else if (typeof parsed.message === 'string') {
          detalheErro = parsed.message;
        }
      }
    } catch {
      // Mantém mensagem padrão se o corpo não for JSON
    }
    throw new Error(detalheErro);
  }

  const blob = await resposta.blob();
  if (blob.size === 0) {
    throw new Error('O arquivo PDF do boleto veio vazio.');
  }

  const pdfBlob =
    blob.type === 'application/pdf'
      ? blob
      : new Blob([blob], { type: 'application/pdf' });

  const url = window.URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `boleto-mensalidade-${mensalidadeId}-${mesReferencia || 'cobranca'}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1500);
}