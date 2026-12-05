import { Link } from 'react-router-dom';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';
import { CardResumoAssociado } from './components/card/CardResumoAssociado';
import { FooterAssociado } from './components/footer/FooterAssocaido';

interface Compromisso {
  id: string;
  dataCurta: string;
  titulo: string;
  local: string;
  rotaDetalhes: string;
}

const DADOS_ASSOCIADO_MOCK = {
  nome: 'Mariana Costa',
  situacaoVinculo: 'Ativo',
  detalheVinculo: 'Cadastro validado',
  mensalidadesAcao: 'Consultar',
  detalheMensalidades: 'Histórico e cobranças',
  proximoEventoData: '08 nov',
  proximoEventoTitulo: 'Encontro de integração',
  quantidadeReservas: 0,
  detalheReservas: 'Agendamentos ativos',
  statusCadastro: 'Dados atualizados',
  ultimaAtualizacao: '12/10/2026',
  mensagemCadastro: 'Seus documentos estão válidos.',
};

const PROXIMOS_COMPROMISSOS_MOCK: Compromisso[] = [
  {
    id: '1',
    dataCurta: '08/11',
    titulo: 'Encontro de integração',
    local: 'Centro Comunitário',
    rotaDetalhes: '/associado/eventos/1',
  },
  {
    id: '2',
    dataCurta: '19/11',
    titulo: 'Oficina de projetos sociais',
    local: 'Auditório da associação',
    rotaDetalhes: '/associado/eventos/2',
  },
  {
    id: '3',
    dataCurta: '02/12',
    titulo: 'Assembleia geral',
    local: 'Sede da associação',
    rotaDetalhes: '/associado/eventos/3',
  },
];

export function MeuPainel() {
  const primeiroNome = DADOS_ASSOCIADO_MOCK.nome.split(' ')[0];

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Meu painel"
          titulo={`Olá, ${primeiroNome}.`}
          subtitulo="Acompanhe seu vínculo, compromissos e novidades da associação."
        />

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-7">
          <CardResumoAssociado
            rotulo="Situação do vínculo"
            valor={DADOS_ASSOCIADO_MOCK.situacaoVinculo}
            detalhe={DADOS_ASSOCIADO_MOCK.detalheVinculo}
          />

          <CardResumoAssociado
            rotulo="Mensalidades"
            valor={DADOS_ASSOCIADO_MOCK.mensalidadesAcao}
            detalhe={DADOS_ASSOCIADO_MOCK.detalheMensalidades}
            to="/associado/pagamentos"
          />

          <CardResumoAssociado
            rotulo="Próximo evento"
            valor={DADOS_ASSOCIADO_MOCK.proximoEventoData}
            detalhe={DADOS_ASSOCIADO_MOCK.proximoEventoTitulo}
            to="/associado/eventos"
          />

          <CardResumoAssociado
            rotulo="Minhas reservas"
            valor={DADOS_ASSOCIADO_MOCK.quantidadeReservas}
            detalhe={DADOS_ASSOCIADO_MOCK.detalheReservas}
            to="/associado/reservas"
            destaqueDetalhe={false}
          />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5 items-start">
          {/* Próximos compromissos */}
          <div className="lg:col-span-8 bg-white rounded-lg border border-slate-200/80 p-6">
            <h2 className="text-sm font-bold text-teal-dark">
              Próximos compromissos
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sua agenda na Associação Exemplo
            </p>

            <div className="mt-5 divide-y divide-slate-100">
              {PROXIMOS_COMPROMISSOS_MOCK.map((item) => (
                <div
                  key={item.id}
                  className="py-4 first:pt-2 last:pb-1 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-5">
                    <span className="text-xs font-bold text-teal-primary w-10 shrink-0 pt-0.5">
                      {item.dataCurta}
                    </span>
                    <div>
                      <h3 className="text-xs font-semibold text-teal-dark">
                        {item.titulo}
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {item.local}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={item.rotaDetalhes}
                    className="text-[11px] text-slate-500 hover:text-teal-dark whitespace-nowrap transition-colors"
                  >
                    Ver detalhes →
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white rounded-lg border border-slate-200/80 p-6">
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
              Seu cadastro
            </span>
            <h2 className="text-base font-bold text-teal-dark mt-2">
              {DADOS_ASSOCIADO_MOCK.statusCadastro}
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed mt-2">
              Última atualização em {DADOS_ASSOCIADO_MOCK.ultimaAtualizacao}.{' '}
              {DADOS_ASSOCIADO_MOCK.mensagemCadastro}
            </p>

            <Link
              to="/associado/cadastro"
              className="mt-5 inline-flex items-center justify-center px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-teal-dark transition-colors"
            >
              Revisar meu cadastro
            </Link>
          </div>
        </section>
      </div>

      <FooterAssociado />
    </div>
  );
}