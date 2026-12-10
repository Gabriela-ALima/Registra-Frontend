import { useCallback, useMemo, useState } from 'react';
import { ErroApi, requisitar } from '../../api/cliente';
import { useCarregar } from '../../hooks/useCarregar';
import { formatarDataPtBr } from '../../utils/formatadores';
import { CardResumoAssociado } from '../associado/components/card/CardResumoAssociado';
import { SecaoAssociado } from '../associado/components/card/SecaoAssociado';
import { ToastAssociado } from '../associado/components/estado/ToastAssociado';
import { NavbarAssociado } from '../associado/components/navbar/NavbarAssocaido';
import {
  LinhaReservaColaborador,
  type ReservaEntidadeApi,
  type SituacaoReserva,
} from './components/LinhaReservaColaborador';
import { ModalNovoServico, type ServicoApi } from './components/modal/ModalNovoServico';

function nomeSolicitante(r: ReservaEntidadeApi): string {
  return (
    r.associado?.nomeCompleto ??
    r.associado?.nome ??
    (r.associadoId ? `Associado #${r.associadoId}` : 'Associado não informado')
  );
}

function infoServico(r: ReservaEntidadeApi, lista: ServicoApi[]): ServicoApi {
  if (r.servico) return r.servico;
  if (r.servicoId !== undefined) {
    return (
      lista.find((s) => s.id === r.servicoId) ?? {
        id: r.servicoId,
        nome: `Serviço #${r.servicoId}`,
      }
    );
  }
  return { id: 0, nome: 'Espaço / Serviço' };
}

export function ReservasColaborador() {
  const carregar = useCallback(async () => {
    const [reservas, servicos] = await Promise.all([
      requisitar<ReservaEntidadeApi[]>('/reservas'),
      requisitar<ServicoApi[]>('/servicos').catch(() => [] as ServicoApi[]),
    ]);
    return { reservas, servicos };
  }, []);

  const { dados, erro, carregando, recarregar } = useCarregar(carregar);
  const [alteracoes, setAlteracoes] = useState<Record<number, ReservaEntidadeApi>>({});
  const [servicosExtras, setServicosExtras] = useState<ServicoApi[]>([]);
  const [processandoId, setProcessandoId] = useState<number | null>(null);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<'Todos' | SituacaoReserva>('Todos');
  const [modalAberto, setModalAberto] = useState(false);
  const [popup, setPopup] = useState<string | null>(null);

  const servicos = useMemo(() => {
    const base = dados?.servicos ?? [];
    const ids = new Set(base.map((s) => s.id));
    return [...servicosExtras.filter((s) => !ids.has(s.id)), ...base];
  }, [dados?.servicos, servicosExtras]);

  const reservas = useMemo(
    () => (dados?.reservas ?? []).map((r) => alteracoes[r.id] ?? r),
    [dados?.reservas, alteracoes],
  );

  function mostrarPopup(msg: string) {
    setPopup(msg);
    window.setTimeout(() => setPopup((a) => (a === msg ? null : a)), 3200);
  }

  async function mutarReserva(r: ReservaEntidadeApi, confirmar: boolean) {
    setProcessandoId(r.id);
    try {
      if (confirmar) {
        const atual = await requisitar<ReservaEntidadeApi>(`/reservas/${r.id}/confirmar`, {
          metodo: 'PATCH',
        });
        setAlteracoes((p) => ({ ...p, [r.id]: { ...r, ...atual, situacao: 'CONFIRMADA' } }));
        mostrarPopup(`Reserva de ${nomeSolicitante(r)} confirmada.`);
      } else {
        await requisitar<void>(`/reservas/${r.id}`, { metodo: 'DELETE' });
        setAlteracoes((p) => ({ ...p, [r.id]: { ...r, situacao: 'CANCELADA' } }));
        mostrarPopup(`Reserva de ${nomeSolicitante(r)} cancelada.`);
      }
    } catch (ex) {
      mostrarPopup(
        ex instanceof ErroApi ? ex.mensagens.join(' ') : 'Falha ao atualizar reserva.',
      );
    } finally {
      setProcessandoId(null);
    }
  }

  const filtradas = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return reservas.filter((item) => {
      if (filtroStatus !== 'Todos' && item.situacao !== filtroStatus) return false;
      if (!t) return true;
      const srv = infoServico(item, servicos);
      return (
        nomeSolicitante(item).toLowerCase().includes(t) ||
        srv.nome.toLowerCase().includes(t) ||
        (srv.local ?? '').toLowerCase().includes(t) ||
        formatarDataPtBr(item.dataReserva).includes(t) ||
        item.dataReserva.slice(0, 10).includes(t)
      );
    });
  }, [reservas, servicos, busca, filtroStatus]);

  return (
    <div className="space-y-5">
      <NavbarAssociado
        breadcrumb="Associação Exemplo / Reservas"
        titulo="Controle de reservas"
        subtitulo="Gerencie solicitações de reservas, cadastre novos espaços ou serviços e acompanhe a ocupação."
        acao={
          <button
            type="button"
            onClick={() => setModalAberto(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold cursor-pointer"
          >
            + Novo espaço / serviço
          </button>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <CardResumoAssociado
          rotulo="Reservas confirmadas"
          valor={reservas.filter((r) => r.situacao === 'CONFIRMADA').length}
          detalhe="Agendamentos ativos"
        />
        <CardResumoAssociado
          rotulo="Aguardando confirmação"
          valor={reservas.filter((r) => r.situacao === 'PENDENTE').length}
          detalhe="Pedidos de associados"
        />
        <CardResumoAssociado
          rotulo="Espaços e serviços"
          valor={servicos.length}
          detalhe="Cadastrados no sistema"
        />
      </section>

      <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por espaço, local, solicitante ou data"
          aria-label="Buscar reserva"
          className="flex-1 h-10 px-4 rounded-md border border-slate-200 bg-white text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary"
        />
        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value as 'Todos' | SituacaoReserva)}
          aria-label="Filtrar por situação"
          className="h-10 px-3.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-teal-dark focus:outline-none focus:border-teal-primary sm:w-36 cursor-pointer"
        >
          <option value="Todos">Todos</option>
          <option value="CONFIRMADA">Confirmada</option>
          <option value="PENDENTE">Pendente</option>
          <option value="CANCELADA">Cancelada</option>
        </select>
      </section>

      <SecaoAssociado>
        <h2 className="text-base font-bold text-teal-dark">Agenda de reservas</h2>
        <p className="text-[11px] text-slate-400 mt-0.5">
          {filtradas.length} {filtradas.length === 1 ? 'reserva encontrada' : 'reservas encontradas'}
        </p>
        {carregando && <p className="py-10 text-center text-xs text-slate-400">Carregando reservas...</p>}
        {!carregando && erro && (
          <div role="alert" className="mt-5 flex items-center justify-between gap-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            <span>{erro}</span>
            <button type="button" onClick={recarregar} className="font-semibold underline cursor-pointer">
              Tentar novamente
            </button>
          </div>
        )}
        {!carregando && !erro && (
          <div className="overflow-x-auto mt-5">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/80 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-400">
                  <th className="py-3 px-4 rounded-l-md">Espaço / Serviço</th>
                  <th className="py-3 px-4">Solicitante</th>
                  <th className="py-3 px-4">Data e horário</th>
                  <th className="py-3 px-4">Situação</th>
                  <th className="py-3 px-4 rounded-r-md">Ação</th>
                </tr>
              </thead>
              {filtradas.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-xs text-slate-400">
                      Nenhuma reserva encontrada com os filtros atuais.
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filtradas.map((r) => (
                    <LinhaReservaColaborador
                      key={r.id}
                      reserva={r}
                      servico={infoServico(r, servicos)}
                      solicitante={nomeSolicitante(r)}
                      ocupada={processandoId === r.id}
                      onConfirmar={(item) => void mutarReserva(item, true)}
                      onCancelar={(item) => void mutarReserva(item, false)}
                    />
                  ))}
                </tbody>
              )}
            </table>
          </div>
        )}
      </SecaoAssociado>

      {modalAberto && (
        <ModalNovoServico
          onFechar={() => setModalAberto(false)}
          onCriado={(criado) => {
            setServicosExtras((p) => [criado, ...p]);
            setModalAberto(false);
            mostrarPopup(`Espaço/serviço "${criado.nome}" cadastrado.`);
          }}
        />
      )}
      <ToastAssociado mensagem={popup} />
    </div>
  );
}