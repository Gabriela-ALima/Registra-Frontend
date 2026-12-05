export function Navbar() {
  return (
    <header className="w-full bg-cream border-b border-border-subtle/60 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <a href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-teal-dark flex items-center justify-center text-white font-bold text-sm">
            A
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-teal-dark text-sm leading-tight">
              Associação Exemplo
            </span>
            <span className="text-[10px] tracking-widest uppercase text-slate-500">
              Comunidade que transforma
            </span>
          </div>
        </a>

        {/* Navegação Central */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-slate-600">
          <a href="#sobre" className="hover:text-teal-dark transition-colors">
            Sobre
          </a>
          <a href="#beneficios" className="hover:text-teal-dark transition-colors">
            Benefícios
          </a>
          <a href="#comunicados" className="hover:text-teal-dark transition-colors">
            Comunicados
          </a>
        </nav>

        {/* Ações à Direita */}
        <div className="flex items-center gap-5">
          <a
            href="/login-associado"
            className="text-xs font-medium text-teal-dark hover:underline"
          >
            Área do Associado
          </a>
          <a
            href="/login-colaborador"
            className="bg-teal-dark text-white text-xs font-medium px-4 py-2.5 rounded hover:bg-teal-dark/90 transition-colors"
          >
            Área do Colaborador
          </a>
        </div>
      </div>
    </header>
  );
}