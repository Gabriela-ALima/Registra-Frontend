import { useCallback, useEffect, useState } from "react";
import { ErroApi } from "../api/cliente";

interface Estado<T> {
  dados: T | null;
  erro: string | null;
  carregando: boolean;
}

export function useCarregar<T>(buscar: () => Promise<T>) {
  const [estado, setEstado] = useState<Estado<T>>({
    dados: null,
    erro: null,
    carregando: true,
  });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;

    buscar()
      .then((dados) => {
        if (ativo) setEstado({ dados, erro: null, carregando: false });
      })
      .catch((excecao: unknown) => {
        if (!ativo) return;

        setEstado({
          dados: null,
          erro:
            excecao instanceof ErroApi
              ? excecao.mensagens.join(" ")
              : "Não foi possível carregar os dados.",
          carregando: false,
        });
      });

    return () => {
      ativo = false;
    };
  }, [buscar, tentativa]);

  const recarregar = useCallback(() => {
    setEstado((anterior) => ({ ...anterior, erro: null, carregando: true }));
    setTentativa((valor) => valor + 1);
  }, []);

  return { ...estado, recarregar };
}