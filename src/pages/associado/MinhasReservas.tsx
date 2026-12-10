import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ErroApi } from '../../api/cliente';
import {
  cancelarReserva,
  criarReserva,
  listarReservas,
} from '../../api/reservas';
import { listarServicos } from '../../api/servicos';
import { useCarregar } from '../../hooks/useCarregar';
import type { Reserva } from '../../tipos/reserva';
import {
  formatarDataCurta,
  formatarHorarioCurto,
  normalizarDataInput,
} from '../../utils/formatadores';
import { SecaoAssociado } from './components/card/SecaoAssociado';
import { EstadoCarregamentoAssociado } from './components/estado/EstadoCarregamentoAssociado';
import { ToastAssociado } from './components/estado/ToastAssociado';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';
import {
  GradeDisponibilidadeReserva,
  type DiaGradeReserva,
  type SlotReservaSelecionado,
} from './components/reserva/GradeDisponibilidadeReserva';
import { TabelaReservasAssociado } from './components/tabela/TabelaReservasAssociado';

const HORARIOS_GRADE = ['08:00', '10:00', '14:00', '16:00', '18:00', '20:00'];
const DIAS_SEMANA = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

function gerarProximosDias(quantidade: number): DiaGradeReserva[] {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  return Array.from({ length: quantidade }, (_, i) => {
    const d = new Date(hoje);
    d.setDate(hoje.getDate() + i);
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return {
      iso: `${d.getFullYear()}-${mes}-${dia}`,
      diaSemana: DIAS_SEMANA[d.getDay()],
      diaMes: `${dia}/${mes}`,
    };
  });
}

export function MinhasReservas() {
  const state = (useLocation().state as {
    servicoId?: number;
    espacoSelecionadoId?: number | string;
  } | null) ?? null;

  const diasGrade = useMemo(() => gerarProximosDias(10), []);
  const servicosHook = useCarregar(listarServicos);
  const reservasHook = useCarregar(listarReservas);

  const servicosAtivos = useMemo(
    () => (servicosHook.dados ?? []).filter((item) => item.ativo),
    [servicosHook.dados],
  );

  const [servicoIdManual, setServicoIdManual] = useState<number | null>(null);
  const [slotSelecionado, setSlotSelecionado] =
    useState<SlotReservaSelecionado | null>(null);
  const [observacao, setObservacao] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);
  const [popup, setPopup] = useState<string | null>(null);

  const servicoAtual = useMemo(() => {
    if (servicosAtivos.length === 0) return null;
    const idAlvo =
      servicoIdManual ?? Number(state?.servicoId ?? state?.espacoSelecionadoId);
    return servicosAtivos.find((s) => s.id === idAlvo) ?? servicosAtivos[0];
  }, [servicosAtivos, servicoIdManual, state?.servicoId, state?.espacoSelecionadoId]);

  const listaReservas = reservasHook.dados ?? [];

  const chavesOcupadas = useMemo(() => {
    const set = new Set<string>();
    if (!servicoAtual) return set;
    for (const r of listaReservas) {
      if (r.servico?.id === servicoAtual.id && r.situacao !== 'CANCELADA') {
        set.add(
          `${normalizarDataInput(r.dataReserva)}|${formatarHorarioCurto(r.horario)}`,
        );
      }
    }
    return set;
  }, [listaReservas, servicoAtual]);

  function mostrarPopup(msg: string) {
    setPopup(msg);
    window.setTimeout(() => setPopup((atual) => (atual === msg ? null : atual)), 3200);
  }

  async function handleConfirmarReserva() {
    if (!servicoAtual || !slotSelecionado || salvando) return;
    setSalvando(true);
    try {
      await criarReserva({
        servicoId: servicoAtual.id,
        dataReserva: slotSelecionado.dataIso,
        horario: slotSelecionado.horario,
        observacao: observacao.trim() || null,
      });
      setSlotSelecionado(null);
      setObservacao('');
      await reservasHook.recarregar();
      mostrarPopup(
        `Reserva solicitada: ${servicoAtual.nome} em ${slotSelecionado.dataFormatada} às ${slotSelecionado.horario}.`,
      );
    } catch (excecao: unknown) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível criar a reserva.',
      );
    } finally {
      setSalvando(false);
    }
  }

  async function handleCancelarReserva(reserva: Reserva) {
    if (cancelandoId !== null) return;
    setCancelandoId(reserva.id);
    try {
      await cancelarReserva(reserva.id);
      await reservasHook.recarregar();
      mostrarPopup(
        `Reserva de ${reserva.servico?.nome ?? 'serviço'} (${formatarDataCurta(reserva.dataReserva)}) cancelada.`,
      );
    } catch (excecao: unknown) {
      mostrarPopup(
        excecao instanceof ErroApi
          ? excecao.mensagens.join(' ')
          : 'Não foi possível cancelar a reserva.',
      );
    } finally {
      setCancelandoId(null);
    }
  }

  const carregando = servicosHook.carregando || reservasHook.carregando;
  const erroGeral = servicosHook.erro || reservasHook.erro;

  return (
    <div className="space-y-6">
      <NavbarAssociado
        breadcrumb="Associação Exemplo / Agendamentos"
        titulo="Minhas reservas"
        subtitulo="Consulte horários, faça reservas e acompanhe a utilização dos espaços."
      />

      <EstadoCarregamentoAssociado
        carregando={carregando}
        erro={erroGeral}
        mensagemCarregando="Carregando serviços e reservas..."
        onTentarNovamente={() => {
          servicosHook.recarregar();
          reservasHook.recarregar();
        }}
      />

      {!carregando && !erroGeral && (
        <>
          <SecaoAssociado>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-teal-dark">
                  Calendário de disponibilidade
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Selecione um serviço e consulte os próximos horários.
                </p>
              </div>

              <div className="w-full sm:w-64">
                <label
                  htmlFor="select-espaco-reserva"
                  className="block text-[11px] font-medium text-slate-500 mb-1"
                >
                  Espaço ou serviço
                </label>
                <select
                  id="select-espaco-reserva"
                  disabled={servicosAtivos.length === 0}
                  value={servicoAtual?.id ?? ''}
                  onChange={(e) => {
                    setServicoIdManual(Number(e.target.value));
                    setSlotSelecionado(null);
                  }}
                  className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-teal-dark font-medium focus:outline-none focus:border-teal-primary cursor-pointer disabled:opacity-60"
                >
                  {servicosAtivos.length === 0 ? (
                    <option value="">Nenhum serviço disponível</option>
                  ) : (
                    servicosAtivos.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nome}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-5 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-100 border border-emerald-200" />
                Livre
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-rose-100 border border-rose-200" />
                Ocupado
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-teal-primary" />
                Selecionado
              </span>
            </div>

            <GradeDisponibilidadeReserva
              servicoAtual={servicoAtual}
              diasGrade={diasGrade}
              horarios={HORARIOS_GRADE}
              chavesOcupadas={chavesOcupadas}
              slotSelecionado={slotSelecionado}
              observacao={observacao}
              salvando={salvando}
              onSelecionarSlot={setSlotSelecionado}
              onChangeObservacao={setObservacao}
              onConfirmar={handleConfirmarReserva}
            />
          </SecaoAssociado>

          <TabelaReservasAssociado
            titulo="Próximas reservas"
            reservas={listaReservas.filter((r) => r.situacao !== 'CANCELADA')}
            permitirCancelar
            cancelandoId={cancelandoId}
            onCancelar={handleCancelarReserva}
          />

          <TabelaReservasAssociado
            titulo="Histórico de reservas"
            reservas={listaReservas.filter((r) => r.situacao === 'CANCELADA')}
          />
        </>
      )}

      <ToastAssociado mensagem={popup} />
    </div>
  );
}