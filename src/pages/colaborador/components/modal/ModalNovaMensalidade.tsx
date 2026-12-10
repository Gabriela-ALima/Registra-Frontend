import { useMemo, useState, type FormEvent } from 'react';
import { ErroApi, requisitar } from '../../../../api/cliente';
import {
  formatarDataPtBr,
  formatarMesReferencia,
} from '../../../../utils/formatadores';

export type SituacaoMensalidade = 'PAGO' | 'PENDENTE' | 'ATRASADO';

export interface AssociadoResumoMensalidade {
  id: number;
  nomeCompleto: string;
  cpf?: string;
}

export interface MensalidadeApi {
  id: number;
  associadoId?: number;
  associado?: AssociadoResumoMensalidade | null;
  mesReferencia: string;
  dataVencimento: string;
  dataPagamento?: string | null;
  valor: number | string;
  situacao: SituacaoMensalidade;
  pagamentoInformado?: boolean;
  avisouPagamento?: boolean;
  comprovanteInformado?: boolean;
}

interface Props {
  associados: AssociadoResumoMensalidade[];
  onFechar: () => void;
  onCriada: (mensalidade: MensalidadeApi, resumoToast: string) => void;
}

function hojeLocalIso(): string {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function mesAtualIso(): string {
  return hojeLocalIso().slice(0, 7);
}

const inputCls =
  'w-full h-9 px-3 rounded-md border border-slate-200 text-xs text-teal-dark focus:outline-none focus:border-teal-primary';
const labelCls = 'block text-[11px] font-semibold text-teal-dark mb-1';

export function ModalNovaMensalidade({
  associados,
  onFechar,
  onCriada,
}: Props) {
  const anoAtual = new Date().getFullYear();
  const [buscaAssoc, setBuscaAssoc] = useState('');
  const [associadoId, setAssociadoId] = useState(
    associados.length > 0 ? String(associados[0].id) : '',
  );
  const [mesReferencia, setMesReferencia] = useState(mesAtualIso);
  const [dataVencimento, setDataVencimento] = useState(hojeLocalIso);
  const [valor, setValor] = useState('85,00');
  const [salvando, setSalvando] = useState(false);
  const [erroForm, setErroForm] = useState<string | null>(null);

  const associadosFiltrados = useMemo(() => {
    const t = buscaAssoc.trim().toLowerCase();
    if (!t) return associados;
    return associados.filter(
      (a) =>
        a.nomeCompleto.toLowerCase().includes(t) ||
        (a.cpf ?? '').toLowerCase().includes(t),
    );
  }, [associados, buscaAssoc]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const idAssoc = Number(associadoId);
    if (!Number.isInteger(idAssoc) || idAssoc <= 0) {
      setErroForm('Selecione o associado pelo nome.');
      return;
    }

    const matchRef = /^(\d{4})-(\d{2})$/.exec(mesReferencia.trim());
    if (!matchRef) {
      setErroForm('Informe o mês de referência no formato AAAA-MM.');
      return;
    }
    const mesRef = Number(matchRef[2]);
    if (mesRef < 1 || mesRef > 12 || Number(matchRef[1]) < anoAtual) {
      setErroForm(
        `O mês de referência não pode ser anterior ao ano de ${anoAtual}.`,
      );
      return;
    }

    const matchVenc = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dataVencimento.trim());
    if (!matchVenc) {
      setErroForm(
        'Informe uma data de vencimento completa no formato AAAA-MM-DD.',
      );
      return;
    }
    if (Number(matchVenc[1]) < anoAtual) {
      setErroForm(
        `A data de vencimento não pode ser anterior ao ano de ${anoAtual}.`,
      );
      return;
    }

    const valorNum = Number(valor.replace(/\./g, '').replace(',', '.'));
    if (Number.isNaN(valorNum) || valorNum <= 0) {
      setErroForm('Informe um valor válido.');
      return;
    }

    setSalvando(true);
    setErroForm(null);
    try {
      const criada = await requisitar<MensalidadeApi>('/mensalidades', {
        metodo: 'POST',
        corpo: {
          associadoId: idAssoc,
          mesReferencia: mesReferencia.trim(),
          dataVencimento: dataVencimento.trim(),
          valor: valorNum,
        },
      });
      onCriada(
        criada,
        `Mensalidade ${formatarMesReferencia(criada.mesReferencia)} gerada • Vencimento ${formatarDataPtBr(criada.dataVencimento)}.`,
      );
    } catch (excecao) {
      setErroForm(
        excecao instanceof ErroApi
          ? excecao.status === 409
            ? 'Já existe mensalidade cadastrada para este associado no mês de referência informado.'
            : excecao.mensagens.join(' ')
          : 'Não foi possível gerar a mensalidade.',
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
      aria-labelledby="titulo-modal-mensalidade"
    >
      <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
              Associação Exemplo / Mensalidades
            </span>
            <h2
              id="titulo-modal-mensalidade"
              className="text-base font-bold text-teal-dark mt-1"
            >
              Nova mensalidade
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
            <label htmlFor="buscar-associado-modal" className={labelCls}>
              Buscar associado pelo nome
            </label>
            <input
              id="buscar-associado-modal"
              type="text"
              value={buscaAssoc}
              onChange={(e) => setBuscaAssoc(e.target.value)}
              placeholder="Digite o nome do associado..."
              className={`${inputCls} mb-2`}
            />
            <label htmlFor="select-associado-modal" className={labelCls}>
              Associado
            </label>
            <select
              id="select-associado-modal"
              value={associadoId}
              onChange={(e) => {
                setAssociadoId(e.target.value);
                if (erroForm) setErroForm(null);
              }}
              className={`${inputCls} bg-white cursor-pointer`}
            >
              {associadosFiltrados.length === 0 ? (
                <option value="">Nenhum associado encontrado</option>
              ) : (
                associadosFiltrados.map((a) => (
                  <option key={a.id} value={String(a.id)}>
                    {a.nomeCompleto}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="referencia-mensalidade" className={labelCls}>
                Mês referência (a partir de {anoAtual})
              </label>
              <input
                id="referencia-mensalidade"
                type="month"
                min={`${anoAtual}-01`}
                value={mesReferencia}
                onChange={(e) => {
                  setMesReferencia(e.target.value);
                  if (erroForm) setErroForm(null);
                }}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="vencimento-mensalidade" className={labelCls}>
                Vencimento (a partir de {anoAtual})
              </label>
              <input
                id="vencimento-mensalidade"
                type="date"
                min={`${anoAtual}-01-01`}
                value={dataVencimento}
                onChange={(e) => {
                  setDataVencimento(e.target.value);
                  if (erroForm) setErroForm(null);
                }}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label htmlFor="valor-mensalidade" className={labelCls}>
              Valor (R$)
            </label>
            <input
              id="valor-mensalidade"
              type="text"
              value={valor}
              onChange={(e) => {
                setValor(e.target.value);
                if (erroForm) setErroForm(null);
              }}
              placeholder="85,00"
              className={inputCls}
            />
          </div>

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
              {salvando ? 'Gerando...' : 'Gerar mensalidade'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}