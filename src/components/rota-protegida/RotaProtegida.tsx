import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAutenticacao } from "../../contextos/autenticacao-contexto";
import type { Perfil } from "../../tipos/autenticacao";
import { destinoPorPerfil } from "../../utils/destino-por-perfil";

interface RotaProtegidaProps {
  perfil: Perfil;
  redirecionarPara: string;
}

export function RotaProtegida({
  perfil,
  redirecionarPara,
}: RotaProtegidaProps) {
  const { usuario, carregando } = useAutenticacao();
  const local = useLocation();

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Carregando...</p>
      </div>
    );
  }

  if (!usuario) {
    return (
      <Navigate to={redirecionarPara} replace state={{ de: local.pathname }} />
    );
  }

  if (usuario.perfil !== perfil) {
    return <Navigate to={destinoPorPerfil(usuario.perfil)} replace />;
  }

  return <Outlet />;
}