import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAutenticacao } from '../contextos/autenticacao-contexto';

interface ItemMenu {
  rotulo: string;
  rota: string;
  badge?: number;
}

const ITENS_MENU_COLABORADOR: ItemMenu[] = [
  { rotulo: 'Visão geral', rota: '/colaborador/visao-geral' },
  { rotulo: 'Associados', rota: '/colaborador/associados' },
  { rotulo: 'Aprovações', rota: '/colaborador/aprovacoes' },
  { rotulo: 'Eventos', rota: '/colaborador/eventos' },
  { rotulo: 'Reservas', rota: '/colaborador/reservas' },
  { rotulo: 'Pagamentos', rota: '/colaborador/pagamentos' },
];

export function LayoutColaborador() {
  const navigate = useNavigate();
  const { usuario, sair } = useAutenticacao();

  const nomeExibicao =
    (usuario && 'nome' in usuario && typeof usuario.nome === 'string' && usuario.nome.trim()) ||
    (usuario && 'nomeCompleto' in usuario && typeof usuario.nomeCompleto === 'string' && usuario.nomeCompleto.trim()) ||
    usuario?.email ||
    'Colaborador';

  function handleSair() {
    sair();
    navigate('/login-colaborador');
  }

  return (
    <div className="min-h-screen flex bg-slate-50/70">
      {/* Sidebar */}
      <aside className="w-60 bg-teal-dark text-white flex flex-col justify-between shrink-0">
        <div>
          <div className="px-5 py-5 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md bg-white text-teal-dark font-bold text-xs flex items-center justify-center">
                R
              </div>
              <span className="text-base font-bold tracking-tight">
                Associação ...
              </span>
            </div>

            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-white/50 block mt-4">
              Associação Exemplo
            </span>
            <span className="text-xs text-white/80 block mt-0.5">
              Colaborador de atendimento
            </span>
          </div>

          <nav className="px-3 py-4 space-y-1">
            {ITENS_MENU_COLABORADOR.map((item) => (
              <NavLink
                key={item.rota}
                to={item.rota}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'text-white/70 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <span>{item.rotulo}</span>

                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="w-5 h-5 rounded-full bg-white text-teal-dark text-[10px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="px-5 py-4 border-t border-white/10 space-y-3">
          <a
            href="#central-ajuda"
            onClick={(e) => e.preventDefault()}
            className="text-[11px] text-white/70 hover:text-white flex items-center gap-1"
          >
            <span>Central de ajuda</span>
            <span aria-hidden="true">↗</span>
          </a>

          <div className="text-[10px] text-white/50">
            <span className="uppercase tracking-[0.16em] block">
              Gestão que aproxima
            </span>
            <strong className="text-xs text-white font-semibold block mt-0.5">
              Registra+
            </strong>
          </div>
        </div>
      </aside>

      {/* Área principal */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Associação Exemplo / Colaborador de atendimento
          </span>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-xs font-semibold text-teal-dark block leading-tight">
                {nomeExibicao}
              </span>
              <span className="text-[10px] text-slate-400 block">
                Colaborador de atendimento
              </span>
            </div>

            <button
              type="button"
              onClick={handleSair}
              className="text-xs text-slate-500 hover:text-teal-dark transition-colors cursor-pointer"
            >
              Sair
            </button>
          </div>
        </header>

        <main className="flex-1 p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}