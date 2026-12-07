import { useNavigate } from 'react-router-dom';
import { LayoutLoginAmbiente } from '../../components/auth/LayoutLoginAmbiente';

export function LoginColaborador() {
  const navigate = useNavigate();

  return (
    <LayoutLoginAmbiente
      breadcrumb="Área do Colaborador / Acesso"
      titulo="Área do Colaborador"
      onEntrar={({ email, senha }) => {
        console.log('Login do colaborador:', { email, senha });
        navigate('/colaborador/visao-geral');
      }}
      linkInferiorTexto="Administrador da Associação"
      linkInferiorRota="/login-administrador"
    />
  );
}