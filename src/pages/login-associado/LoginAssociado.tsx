import { Link } from 'react-router-dom';
import { LayoutLoginAmbiente } from '../../components/auth/LayoutLoginAmbiente';
import { useEntrar } from '../../hooks/useEntrar';

export function LoginAssociado() {
  const { enviar, erro, carregando } = useEntrar('ASSOCIADO');

  return (
    <LayoutLoginAmbiente
      breadcrumb="Área do Associado / Acesso"
      titulo="Área do Associado"
      onEntrar={enviar}
      erro={erro}
      carregando={carregando}
      rodapeExtra={
        <div className="mt-3 bg-slate-200/70 rounded-md py-2.5 px-4 text-center">
          <span className="text-[11px] text-slate-600">
            Ainda não é associado?{' '}
            <Link
              to="/associe-se"
              className="font-semibold text-teal-primary hover:underline"
            >
              Quero me cadastrar
            </Link>
          </span>
        </div>
      }
      linkInferiorTexto="Administrador da Associação"
      linkInferiorRota="/login-colaborador"
    />
  );
}