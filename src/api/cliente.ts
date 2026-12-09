const URL_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:4000";
const CHAVE_TOKEN = "registra:token";

export const EVENTO_SESSAO_EXPIRADA = "registra:sessao-expirada";

export class ErroApi extends Error {
  status: number;
  mensagens: string[];

  constructor(status: number, mensagens: string[]) {
    super(mensagens.join(" "));
    this.status = status;
    this.mensagens = mensagens;
  }
}

export function lerToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(CHAVE_TOKEN);
}

export function salvarToken(token: string): void {
  localStorage.setItem(CHAVE_TOKEN, token);
}

export function removerToken(): void {
  localStorage.removeItem(CHAVE_TOKEN);
}

type Opcoes = {
  metodo?: "GET" | "POST" | "PATCH" | "DELETE";
  corpo?: unknown;
  autenticado?: boolean;
};

async function lerJson(resposta: Response): Promise<unknown> {
  const texto = await resposta.text();

  if (!texto) return null;

  try {
    return JSON.parse(texto) as unknown;
  } catch {
    return null;
  }
}

function extrairMensagens(dados: unknown): string[] {
  if (typeof dados === "object" && dados !== null && "message" in dados) {
    const { message } = dados as { message: unknown };

    if (Array.isArray(message)) return message.map(String);
    if (typeof message === "string") return [message];
  }

  return ["Ocorreu um erro inesperado."];
}

export async function requisitar<T>(
  caminho: string,
  opcoes: Opcoes = {},
): Promise<T> {
  const { metodo = "GET", corpo, autenticado = true } = opcoes;

  const cabecalhos: Record<string, string> = {};

  if (corpo !== undefined) {
    cabecalhos["Content-Type"] = "application/json";
  }

  const token = lerToken();
  if (autenticado && token) {
    cabecalhos.Authorization = `Bearer ${token}`;
  }

  let resposta: Response;

  try {
    resposta = await fetch(`${URL_BASE}${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi(0, ["Não foi possível conectar ao servidor."]);
  }

  if (resposta.status === 204) {
    return undefined as T;
  }

  const dados = await lerJson(resposta);

  if (!resposta.ok) {
    if (resposta.status === 401 && autenticado) {
      removerToken();
      window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
    }

    throw new ErroApi(resposta.status, extrairMensagens(dados));
  }

  return dados as T;
}