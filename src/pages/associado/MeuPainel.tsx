import { Link } from 'react-router-dom';
import { buscarMeuCadastro } from '../../api/associados';
import { useCarregar } from '../../hooks/useCarregar';
import { CardResumoAssociado } from './components/card/CardResumoAssociado';
import { FooterAssociado } from './components/footer/FooterAssocaido';
import { NavbarAssociado } from './components/navbar/NavbarAssocaido';

function formatarDataPtBr(dataIso?: string): string {
  if (!dataIso) {
    return '—';
  }

  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) {
    return dataIso.slice(0, 10);
  }

  return data.toLocaleDateString('pt-BR');
}

function formatarSituacao(situacao?: string): string {
  if (!situacao) {
    return '—';
  }

  return situacao.charAt(0).toUpperCase() + situacao.slice(1).toLowerCase();
}

export function MeuPainel() {
  const {
    dados: associado,
    erro: erroCarregamento,
    carregando,
    recarregar,
  } = useCarregar(buscarMeuCadastro);

  const primeiroNome = associado?.nomeCompleto?.trim().split(/\s+/)[0];
  const tituloSaudacao = primeiroNome ? `Olá, ${primeiroNome}.` : 'Olá.';
  const situacaoFormatada = formatarSituacao(associado?.situacao);
  const ultimaAtualizacao = formatarDataPtBr(associado?.updatedAt);
  const termoConcluido = Boolean(associado?.cadastroConcluido);

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] justify-between">
      <div>
        <NavbarAssociado
          breadcrumb="Associação Exemplo / Meu painel"
          titulo={tituloSaudacao}
          subtitulo="Acompanhe seu vínculo, compromissos e novidades da associação."
        />

        {carregando && (
          <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-7">
            <p className="text-sm text-slate-600">Carregando informações do painel...</p>
          </section>
        )}

        {erroCarregamento && !carregando && (
          <section className="bg-white rounded-lg border border-slate-200/80 p-6 mt-7 flex flex-col gap-3">
            <p className="text-sm text-red-600">{erroCarregamento}</p>
            <div>
              <button
                type="button"
                onClick={recarregar}
                className="bg-teal-primary hover:bg-teal-hover text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer"
              >
                Tentar novamente
              </button>
            </div>
          </section>
        )}

        {!carregando && !erroCarregamento && (
          <>
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-7">
              <CardResumoAssociado
                rotulo="Situação do vínculo"
                valor={situacaoFormatada}
                detalhe={
                  termoConcluido ? 'Cadastro concluído' : 'Termo pendente'
                }
              />

              <CardResumoAssociado
                rotulo="Mensalidades"
                valor="Consultar"
                detalhe="Histórico e cobranças"
                to="/associado/pagamentos"
              />

              <CardResumoAssociado
                rotulo="Próximo evento"
                valor="—"
                detalhe="Sem eventos carregados"
                to="/associado/eventos"
              />

              <CardResumoAssociado
                rotulo="Minhas reservas"
                valor={0}
                detalhe="Sem reservas carregadas"
                to="/associado/reservas"
                destaqueDetalhe={false}
              />
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5 items-start">
              <div className="lg:col-span-8 bg-white rounded-lg border border-slate-200/80 p-6">
                <h2 className="text-sm font-bold text-teal-dark">
                  Próximos compromissos
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sua agenda na Associação Exemplo
                </p>

                <div className="mt-5 py-6 text-center border-t border-slate-100">
                  <p className="text-xs text-slate-500">
                    Nenhum compromisso carregado no momento.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-4 bg-white rounded-lg border border-slate-200/80 p-6">
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
                  Seu cadastro
                </span>
                <h2 className="text-base font-bold text-teal-dark mt-2">
                  {termoConcluido ? 'Cadastro concluído' : 'Aceite pendente'}
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed mt-2">
                  Última atualização em {ultimaAtualizacao}.
                </p>

                <Link
                  to="/associado/cadastro"
                  className="mt-5 inline-flex items-center justify-center px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-teal-dark transition-colors"
                >
                  Revisar meu cadastro
                </Link>
              </div>
            </section>
          </>
        )}
      </div>

      <FooterAssociado />
    </div>
  );
}