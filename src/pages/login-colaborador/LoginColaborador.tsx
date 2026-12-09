import { LayoutLoginAmbiente } from '../../components/auth/LayoutLoginAmbiente';
import { useEntrar } from '../../hooks/useEntrar';

export function LoginColaborador() {
  const { enviar, erro, carregando } = useEntrar('COLABORADOR');

  return (
    <LayoutLoginAmbiente
      breadcrumb="Área do Colaborador / Acesso"
      titulo="Área do Colaborador"
      onEntrar={enviar}
      erro={erro}
      carregando={carregando}
      linkInferiorTexto="Área do Associado"
      linkInferiorRota="/login-associado"
    />
  );
}