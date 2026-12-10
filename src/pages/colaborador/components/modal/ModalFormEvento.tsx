import { useState, type FormEvent } from 'react';
import { ErroApi, requisitar } from '../../../../api/cliente';
import { normalizarDataInput } from '../../../../utils/formatadores';

export type SituacaoEventoApi = 'ATIVO' | 'ENCERRADO' | 'CANCELADO';

export interface EventoApi {
  id: number;
  titulo: string;
  descricao?: string | null;
  data: string;
  horario: string;
  local: string;
  capacidadeMaxima?: number | null;
  situacao: SituacaoEventoApi;
  totalInscritos?: number;
  inscritos?: number | Array<Record<string, unknown>>;
  confirmados?: Array<Record<string, unknown>>;
  presencas?: Array<Record<string, unknown>>;
}

interface Props {
  editandoEvento: EventoApi | null;
  onFechar: () => void;
  onSalvo: (evento: EventoApi, modo: 'criar' | 'editar') => void;
}

const inputCls =
  'w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary';
const labelCls = 'block text-[11px] font-semibold text-teal-dark mb-1';

export function ModalFormEvento({ editandoEvento, onFechar, onSalvo }: Props) {
  const [form, setForm] = useState({
    titulo: editandoEvento?.titulo ?? '',
    descricao: editandoEvento?.descricao ?? '',
    data: editandoEvento ? normalizarDataInput(editandoEvento.data) : '',
    horario: editandoEvento?.horario ?? '19:30',
    local: editandoEvento?.local ?? '',
    capacidadeMaxima: editandoEvento?.capacidadeMaxima
      ? String(editandoEvento.capacidadeMaxima)
      : '80',
    situacao: (editandoEvento?.situacao ?? 'ATIVO') as SituacaoEventoApi,
  });
  const [salvando, setSalvando] = useState(false);
  const [erroForm, setErroForm] = useState<string | null>(null);

  function setCampo(campo: keyof typeof form, valor: string) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    if (erroForm) setErroForm(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const tituloLimpo = form.titulo.trim();
    const localLimpo = form.local.trim();
    const horarioLimpo = form.horario.trim();

    if (!tituloLimpo || !form.data || !localLimpo) {
      setErroForm('Preencha título, data e local do evento.');
      return;
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(horarioLimpo)) {
      setErroForm('Informe o horário no formato HH:mm (ex.: 19:30).');
      return;
    }

    const cap = form.capacidadeMaxima.trim()
      ? Number(form.capacidadeMaxima.trim())
      : undefined;
    if (cap !== undefined && (!Number.isInteger(cap) || cap < 1)) {
      setErroForm('A capacidade máxima deve ser um número inteiro maior que 0.');
      return;
    }

    setSalvando(true);
    setErroForm(null);

    try {
      const corpo = {
        titulo: tituloLimpo,
        descricao: form.descricao.trim() || undefined,
        data: form.data,
        horario: horarioLimpo,
        local: localLimpo,
        capacidadeMaxima: cap,
        ...(editandoEvento ? { situacao: form.situacao } : {}),
      };
      const salvo = editandoEvento
        ? await requisitar<EventoApi>(`/eventos/${editandoEvento.id}`, {
            metodo: 'PATCH',
            corpo,
          })
        : await requisitar<EventoApi>('/eventos', { metodo: 'POST', corpo });
      onSalvo(salvo, editandoEvento ? 'editar' : 'criar');
    } catch (excecao) {
      setErroForm(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível salvar o evento.',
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
      aria-labelledby="titulo-modal-evento"
    >
      <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
              Associação Exemplo / Eventos
            </span>
            <h2
              id="titulo-modal-evento"
              className="text-base font-bold text-teal-dark mt-1"
            >
              {editandoEvento ? 'Editar evento' : 'Novo evento'}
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
            <label htmlFor="titulo-evento" className={labelCls}>
              Título do evento
            </label>
            <input
              id="titulo-evento"
              type="text"
              value={form.titulo}
              onChange={(e) => setCampo('titulo', e.target.value)}
              placeholder="Ex.: Assembleia geral"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="descricao-evento" className={labelCls}>
              Descrição (opcional)
            </label>
            <input
              id="descricao-evento"
              type="text"
              value={form.descricao}
              onChange={(e) => setCampo('descricao', e.target.value)}
              placeholder="Ex.: Prestação de contas da diretoria"
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="data-evento" className={labelCls}>
                Data
              </label>
              <input
                id="data-evento"
                type="date"
                value={form.data}
                onChange={(e) => setCampo('data', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="horario-evento" className={labelCls}>
                Horário
              </label>
              <input
                id="horario-evento"
                type="text"
                value={form.horario}
                onChange={(e) => setCampo('horario', e.target.value)}
                placeholder="19:30"
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="local-evento" className={labelCls}>
                Local
              </label>
              <input
                id="local-evento"
                type="text"
                value={form.local}
                onChange={(e) => setCampo('local', e.target.value)}
                placeholder="Ex.: Salão principal da sede"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="capacidade-evento" className={labelCls}>
                Capacidade máxima
              </label>
              <input
                id="capacidade-evento"
                type="number"
                min={1}
                value={form.capacidadeMaxima}
                onChange={(e) => setCampo('capacidadeMaxima', e.target.value)}
                placeholder="80"
                className={inputCls}
              />
            </div>
          </div>
          {editandoEvento && (
            <div>
              <label htmlFor="situacao-evento" className={labelCls}>
                Situação
              </label>
              <select
                id="situacao-evento"
                value={form.situacao}
                onChange={(e) => setCampo('situacao', e.target.value)}
                className={`${inputCls} bg-white cursor-pointer`}
              >
                <option value="ATIVO">Ativo</option>
                <option value="ENCERRADO">Encerrado</option>
                <option value="CANCELADO">Cancelado</option>
              </select>
            </div>
          )}
          {erroForm && (
            <p className="text-[11px] font-medium text-rose-600">{erroForm}</p>
          )}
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
              {salvando
                ? 'Salvando...'
                : editandoEvento
                  ? 'Salvar alterações'
                  : 'Criar evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}