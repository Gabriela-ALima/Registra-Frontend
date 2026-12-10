import { useState, type FormEvent } from 'react';
import { ErroApi, requisitar } from '../../../../api/cliente';

export interface ServicoApi {
  id: number;
  nome: string;
  descricao?: string | null;
  local?: string | null;
  capacidade?: number | null;
  ativo?: boolean;
}

interface Props {
  onFechar: () => void;
  onCriado: (servico: ServicoApi) => void;
}

const inputCls =
  'w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary';
const labelCls = 'block text-[11px] font-semibold text-teal-dark mb-1';

export function ModalNovoServico({ onFechar, onCriado }: Props) {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [local, setLocal] = useState('');
  const [capacidade, setCapacidade] = useState('');
  const [ativo, setAtivo] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nomeLimpo = nome.trim();
    if (!nomeLimpo) return setErro('O nome do espaço/serviço é obrigatório.');
    if (nomeLimpo.length > 150) return setErro('Máximo de 150 caracteres.');
    if (descricao.trim().length > 500) return setErro('Máximo de 500 caracteres.');
    if (local.trim().length > 150) return setErro('Máximo de 150 caracteres.');

    let cap: number | null = null;
    if (capacidade.trim()) {
      const n = Number(capacidade.trim());
      if (!Number.isInteger(n) || n < 1) {
        return setErro('Capacidade deve ser um inteiro maior que 0.');
      }
      cap = n;
    }

    setSalvando(true);
    setErro(null);
    try {
      const criado = await requisitar<ServicoApi>('/servicos', {
        metodo: 'POST',
        corpo: {
          nome: nomeLimpo,
          descricao: descricao.trim() || null,
          local: local.trim() || null,
          capacidade: cap,
          ativo,
        },
      });
      onCriado(criado);
    } catch (ex) {
      setErro(
        ex instanceof ErroApi
          ? ex.mensagens.join(' ')
          : 'Não foi possível cadastrar.',
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-novo-servico"
    >
      <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
              Associação Exemplo / Serviços
            </span>
            <h2
              id="titulo-modal-novo-servico"
              className="text-base font-bold text-teal-dark mt-1"
            >
              Novo espaço ou serviço
            </h2>
          </div>
          <button
            type="button"
            disabled={salvando}
            onClick={onFechar}
            aria-label="Fechar modal"
            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label htmlFor="nome-servico" className={labelCls}>Nome</label>
            <input
              id="nome-servico"
              type="text"
              maxLength={150}
              value={nome}
              onChange={(e) => { setNome(e.target.value); setErro(null); }}
              placeholder="Ex.: Quadra de esportes"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="descricao-servico" className={labelCls}>
              Descrição (opcional)
            </label>
            <input
              id="descricao-servico"
              type="text"
              maxLength={500}
              value={descricao}
              onChange={(e) => { setDescricao(e.target.value); setErro(null); }}
              placeholder="Ex.: Quadra poliesportiva coberta"
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="local-servico" className={labelCls}>Local (opcional)</label>
              <input
                id="local-servico"
                type="text"
                maxLength={150}
                value={local}
                onChange={(e) => { setLocal(e.target.value); setErro(null); }}
                placeholder="Ex.: Área externa"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="capacidade-servico" className={labelCls}>
                Capacidade (opcional)
              </label>
              <input
                id="capacidade-servico"
                type="number"
                min={1}
                value={capacidade}
                onChange={(e) => { setCapacidade(e.target.value); setErro(null); }}
                placeholder="Ex.: 20"
                className={inputCls}
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-teal-dark cursor-pointer pt-0.5">
            <input
              type="checkbox"
              checked={ativo}
              onChange={(e) => setAtivo(e.target.checked)}
              className="rounded border-slate-300 text-teal-primary"
            />
            <span>Serviço ativo para reservas</span>
          </label>
          {erro && <p className="text-[11px] font-medium text-rose-600">{erro}</p>}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={salvando}
              onClick={onFechar}
              className="px-3.5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
            >
              {salvando ? 'Salvando...' : 'Cadastrar serviço'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}