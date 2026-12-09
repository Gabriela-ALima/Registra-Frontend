import { Link } from 'react-router-dom';

export function FooterAssociado() {
  return (
    <footer className="pt-10 pb-2 flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-400">
      <span>© 2026 Registra+ • Plataforma de gestão associativa</span>
      <div className="flex items-center gap-3">
        <Link to="/privacidade" className="hover:text-slate-600 transition-colors">
          Privacidade
        </Link>
        <span>•</span>
        <Link to="/ajuda" className="hover:text-slate-600 transition-colors">
          Ajuda
        </Link>
      </div>
    </footer>
  );
}