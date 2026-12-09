import { Link } from 'react-router-dom';


interface ItemBeneficio {
  id: string;
  numero: string;
  titulo: string;
  descricao: string;
  icone: 'casa' | 'atividade' | 'porcentagem' | 'calendario';
}

interface ItemEvento {
  id: string;
  data: string;
  categoria: string;
  titulo: string;
  localEHorario: string;
}

const BENEFICIOS: ItemBeneficio[] = [
  {
    id: '1',
    numero: '01',
    titulo: 'Espaços para todos',
    descricao: 'Ambientes cuidados para esporte, convivência e celebrações.',
    icone: 'casa',
  },
  {
    id: '2',
    numero: '02',
    titulo: 'Atividades que conectam',
    descricao: 'Oficinas, grupos e experiências para todas as idades.',
    icone: 'atividade',
  },
  {
    id: '3',
    numero: '03',
    titulo: 'Vantagens exclusivas',
    descricao: 'Parcerias locais, serviços e condições para associados.',
    icone: 'porcentagem',
  },
  {
    id: '4',
    numero: '04',
    titulo: 'Eventos e encontros',
    descricao: 'Uma agenda viva para fortalecer vínculos e criar memórias.',
    icone: 'calendario',
  },
];

const PROXIMOS_EVENTOS: ItemEvento[] = [
  {
    id: '1',
    data: '19 NOV',
    categoria: 'OFICINA',
    titulo: 'Projetos sociais: da ideia à ação',
    localEHorario: 'Auditório da associação • 19h',
  },
  {
    id: '2',
    data: '02 DEZ',
    categoria: 'COMUNICADO',
    titulo: 'Assembleia geral de associados',
    localEHorario: 'Sede da associação • 18h30',
  },
  {
    id: '3',
    data: '15 DEZ',
    categoria: 'EVENTO',
    titulo: 'Feira de talentos da comunidade',
    localEHorario: 'Praça de convivência • 10h',
  },
];

function IconeBeneficio({ tipo }: { tipo: ItemBeneficio['icone'] }) {
  switch (tipo) {
    case 'casa':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z" />
        </svg>
      );
    case 'atividade':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l5-6 4 4 5-7 4 5M3 20h18" />
        </svg>
      );
    case 'porcentagem':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 5L5 19M7.5 7.5h.01M16.5 16.5h.01" />
        </svg>
      );
    case 'calendario':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
  }
}

export function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-teal-dark">

      <main className="flex-1">
        <section className="relative">
          <div className="relative h-[540px] w-full overflow-hidden bg-teal-dark">
            <img
              src="/images/comunidade-hero.jpg"
              alt="Membros da associação reunidos"
              className="absolute inset-0 w-full h-full object-cover object-right md:object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-teal-dark/95 via-teal-dark/75 to-transparent" />

            <div className="relative max-w-6xl mx-auto px-6 h-full flex flex-col justify-center pb-14">
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-emerald-300/80 mb-3">
                Juntos, fazemos acontecer
              </span>
              <h1 className="text-4xl md:text-5xl font-bold text-white max-w-md leading-[1.12] tracking-tight">
                Um lugar para pertencer, participar e transformar.
              </h1>
              <p className="text-sm text-slate-200 max-w-md mt-4 leading-relaxed">
                Bem-vindo à Associação Exemplo. Há mais de 20 anos, criamos oportunidades
                e fortalecemos os laços da nossa comunidade.
              </p>
              <div className="mt-7">
                <a
                  href="#sobre"
                  className="inline-flex items-center gap-3 bg-teal-primary hover:bg-teal-hover text-white text-xs font-medium px-5 py-3 rounded transition-colors"
                >
                  <span>Conheça a associação</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>

          <div className="max-w-4xl mx-auto px-6 -mt-14 relative z-10">
            <div className="bg-teal-primary rounded-md px-8 py-7 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-emerald-200 block mb-1">
                  Uma comunidade feita por pessoas
                </span>
                <h2 className="text-xl md:text-2xl font-bold text-white">
                  Faça parte da nossa associação!
                </h2>
                <p className="text-xs text-emerald-100/90 mt-1">
                  Participe de atividades, aproveite benefícios exclusivos e ajude a construir uma comunidade ainda melhor.
                </p>
              </div>
              <Link
                to="/associe-se"
                className="shrink-0 bg-white text-teal-dark hover:bg-slate-100 text-xs font-semibold px-5 py-3 rounded inline-flex items-center gap-3 transition-colors"
              >
                <span>Quero me associar</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        <section id="beneficios" className="py-24 max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-teal-primary block mb-2">
                Viver a associação
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-teal-dark leading-tight max-w-sm">
                Benefícios que acompanham você
              </h2>
            </div>
            <p className="text-xs text-slate-600 max-w-xs leading-relaxed">
              Mais possibilidades para cuidar de si, encontrar pessoas e aproveitar a cidade.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-border-subtle divide-y sm:divide-y-0 sm:divide-x divide-border-subtle">
            {BENEFICIOS.map((beneficio) => (
              <div key={beneficio.id} className="p-7 flex flex-col justify-between min-h-[210px]">
                <div className="flex items-center justify-between text-teal-primary mb-8">
                  <IconeBeneficio tipo={beneficio.icone} />
                  <span className="text-[11px] text-slate-400 font-mono">{beneficio.numero}</span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-teal-dark mb-2">{beneficio.titulo}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{beneficio.descricao}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="sobre" className="w-full bg-teal-dark text-white">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 relative min-h-[380px] lg:min-h-[460px]">
              <img
                src="/images/comunidade-hero.jpg"
                alt="Comunidade reunida"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-teal-dark/90 via-transparent to-transparent" />
              <div className="absolute bottom-8 left-8">
                <span className="text-4xl font-bold block tracking-tight">20+</span>
                <span className="text-xs text-slate-300 block max-w-[140px] mt-1">
                  anos fortalecendo nossa comunidade
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 px-8 py-14 lg:px-16 lg:py-20 flex flex-col justify-center">
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-emerald-400 mb-3">
                Sobre nós
              </span>
              <h2 className="text-3xl md:text-4xl font-bold leading-tight max-w-md">
                Conexões que movimentam uma comunidade inteira.
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed max-w-lg mt-5">
                Nossa missão é aproximar pessoas e criar caminhos para o desenvolvimento social,
                cultural e esportivo. Promovemos ações que acolhem diferentes gerações e
                valorizam a participação de cada associado.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 border-t border-white/15 mt-10 pt-8 max-w-lg">
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-emerald-400 block mb-1.5">
                    Missão
                  </span>
                  <p className="text-xs text-slate-300">
                    Fortalecer vínculos e ampliar oportunidades.
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-emerald-400 block mb-1.5">
                    Objetivo
                  </span>
                  <p className="text-xs text-slate-300">
                    Construir uma comunidade ativa, solidária e plural.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="comunicados" className="py-24 max-w-6xl mx-auto px-6">
          <div className="mb-12">
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-teal-primary block mb-2">
              Fique por dentro
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-teal-dark leading-tight max-w-md">
              Comunicados e próximos encontros
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <article className="lg:col-span-7 relative rounded-md overflow-hidden min-h-[360px] flex flex-col justify-between p-7 bg-teal-dark">
              <img
                src="/images/comunidade-hero.jpg"
                alt="Encontro de integração"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-teal-dark/95 via-teal-dark/30 to-transparent" />

              <div className="relative z-10">
                <span className="bg-white text-teal-dark text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-sm">
                  Destaque
                </span>
              </div>

              <div className="relative z-10 text-white max-w-md">
                <span className="text-[10px] tracking-widest uppercase text-slate-300 block mb-1.5">
                  08 NOV 2026
                </span>
                <h3 className="text-xl md:text-2xl font-bold leading-snug">
                  Encontro de integração reúne associados e famílias
                </h3>
                <p className="text-xs text-slate-200 mt-2">
                  Uma tarde de atividades, música e boas conversas no Centro Comunitário.
                </p>
              </div>
            </article>

            <div className="lg:col-span-5 border-y border-border-subtle divide-y divide-border-subtle flex flex-col justify-between">
              {PROXIMOS_EVENTOS.map((evento) => (
                <div
                  key={evento.id}
                  className="py-6 px-4 flex items-start gap-6 hover:bg-white/60 transition-colors"
                >
                  <span className="text-xs font-bold text-teal-primary whitespace-nowrap pt-1 w-14">
                    {evento.data}
                  </span>
                  <div>
                    <span className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 block mb-1">
                      {evento.categoria}
                    </span>
                    <h4 className="text-sm font-bold text-teal-dark">{evento.titulo}</h4>
                    <p className="text-xs text-slate-500 mt-1">{evento.localEHorario}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}