import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { removerToken } from '../api/cliente';
import { buscarMeuCadastro } from '../api/associados';

interface ItemMenu {
  rotulo: string;
  caminho: string;
}

const MENU_ASSOCIADO: ItemMenu[] = [
  { rotulo: 'Meu painel', caminho: '/associado/painel' },
  { rotulo: 'Meu cadastro', caminho: '/associado/cadastro' },
  { rotulo: 'Documentos', caminho: '/associado/documentos' },
  { rotulo: 'Eventos', caminho: '/associado/eventos' },
  { rotulo: 'Pagamentos', caminho: '/associado/pagamentos' },
  { rotulo: 'Serviços', caminho: '/associado/servicos' },
  { rotulo: 'Reservas', caminho: '/associado/reservas' },
];

export function LayoutAssociado() {
  const navigate = useNavigate();
  const [nomeUsuario, setNomeUsuario] = useState<string>('Associado');

  useEffect(() => {
    let ativo = true;

    buscarMeuCadastro()
      .then((dados) => {
        if (!ativo) return;
        const nome =
          dados?.nomeCompleto?.trim() ||
          ('nome' in dados && typeof dados.nome === 'string'
            ? dados.nome.trim()
            : '') ||
          'Associado';
        setNomeUsuario(nome);
      })
      .catch(() => {
        // mantém fallback neutro caso não carregue no layout
      });

    return () => {
      ativo = false;
    };
  }, []);

  function sairDoAmbiente() {
    removerToken();
    navigate('/login-associado');
  }

  return (
    <div className="min-h-screen flex bg-[#F3F4F6] text-teal-dark">
      {/* SIDEBAR ESQUERDA */}
      <aside className="w-60 shrink-0 bg-teal-dark text-white flex flex-col justify-between">
        <div>
          {/* Topo da Sidebar */}
          <div className="h-14 px-5 border-b border-white/10 flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-white text-teal-dark font-bold text-xs flex items-center justify-center shrink-0">
              A
            </div>
            <span className="font-semibold text-sm truncate">Associação ...</span>
          </div>

          <div className="px-5 pt-5 pb-3">
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-400 block">
              Associação Exemplo
            </span>
            <span className="text-xs text-slate-300 mt-0.5 block">Associado</span>
          </div>

          {/* Navegação principal */}
          <nav className="px-3 space-y-1">
            {MENU_ASSOCIADO.map((item) => (
              <NavLink
                key={item.caminho}
                to={item.caminho}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {item.rotulo}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Rodapé da Sidebar */}
        <div className="p-5 border-t border-white/10 space-y-4">
          <button
            type="button"
            onClick={() => navigate('/associado/ajuda')}
            className="text-[11px] text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Central de ajuda</span>
            <span aria-hidden="true">↗</span>
          </button>

          <div className="pt-3 border-t border-white/10">
            <span className="text-[9px] tracking-[0.16em] uppercase text-slate-400 block">
              Gestão que aproxima
            </span>
            <span className="text-xs font-semibold text-white block mt-0.5">
              Registra+
            </span>
          </div>
        </div>
      </aside>

      {/* COLUNA DIREITA: TOPBAR + CONTEÚDO */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Associação Exemplo / Associado
          </span>

          <div className="flex items-center gap-4">
            <div className="text-right leading-tight">
              <span className="block text-xs font-semibold text-teal-dark">
                {nomeUsuario}
              </span>
              <span className="block text-[10px] text-slate-400">
                Associado
              </span>
            </div>

            <button
              type="button"
              onClick={sairDoAmbiente}
              className="text-xs text-slate-500 hover:text-teal-dark transition-colors cursor-pointer"
            >
              Sair
            </button>
          </div>
        </header>

        <main className="flex-1 px-8 py-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}