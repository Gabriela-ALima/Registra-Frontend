export function Footer() {
  return (
    <footer className="bg-teal-dark text-white pt-16 pb-10">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-14 border-b border-white/10">
          {/* Coluna 1: Identidade */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded bg-white text-teal-dark flex items-center justify-center font-bold text-sm">
                A
              </div>
              <div>
                <span className="font-semibold text-sm block leading-none">
                  Associação Exemplo
                </span>
                <span className="text-[9px] tracking-widest uppercase text-slate-400">
                  Comunidade que transforma
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-[220px]">
              Uma associação feita com a comunidade e para a comunidade.
            </p>
          </div>

          {/* Coluna 2: Contato */}
          <div>
            <h5 className="text-xs font-semibold text-white mb-3">Contato</h5>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>contato@associacaoexemplo.org.br</li>
              <li>(51) 3333-0000</li>
            </ul>
          </div>

          {/* Coluna 3: Endereço */}
          <div>
            <h5 className="text-xs font-semibold text-white mb-3">Onde estamos</h5>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>Rua das Comunidades, 120</li>
              <li>Porto Alegre / RS</li>
            </ul>
          </div>

          {/* Coluna 4: Redes e Acesso */}
          <div>
            <h5 className="text-xs font-semibold text-white mb-3">Redes sociais</h5>
            <p className="text-xs text-slate-400 mb-2">Instagram • Facebook • YouTube</p>
            <a
              href="/login-colaborador"
              className="text-xs text-emerald-400 hover:underline"
            >
              Administrador da Associação
            </a>
          </div>
        </div>

        {/* Assinatura Registra+ */}
        <div className="pt-8 text-center text-[11px] text-slate-400">
          <span className="font-semibold text-white">Registra+</span> — Tecnologia para gestão de associações
        </div>
      </div>
    </footer>
  );
}