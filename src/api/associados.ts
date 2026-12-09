import type {
  Associado,
  DadosAtualizacaoAssociado,
  DadosCadastro,
} from "../tipos/associado";
import { requisitar } from "./cliente";

export function cadastrarAssociado(dados: DadosCadastro): Promise<Associado> {
  return requisitar<Associado>("/associados", {
    metodo: "POST",
    corpo: dados,
    autenticado: false,
  });
}

export function buscarMeuCadastro(): Promise<Associado> {
  return requisitar<Associado>("/associados/meu-cadastro");
}

export function atualizarMeuCadastro(
  dados: DadosAtualizacaoAssociado,
): Promise<Associado> {
  return requisitar<Associado>("/associados/meu-cadastro", {
    metodo: "PATCH",
    corpo: dados,
  });
}