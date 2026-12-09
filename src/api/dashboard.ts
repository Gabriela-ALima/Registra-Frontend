import type { IndicadoresColaborador } from "../tipos/dashboard";
import { requisitar } from "./cliente";

export function buscarIndicadores(): Promise<IndicadoresColaborador> {
  return requisitar<IndicadoresColaborador>("/dashboard/indicadores");
}