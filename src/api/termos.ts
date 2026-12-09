import { requisitar } from './cliente';
import type {
  AceitarTermoPayload,
  TermoAceiteRegistro,
  TermoVigente,
} from '../tipos/termo';

export function buscarTermoVigente(): Promise<TermoVigente> {
  return requisitar<TermoVigente>('/termos/vigente');
}

export function aceitarTermoVigente(
  payload: AceitarTermoPayload,
): Promise<TermoAceiteRegistro> {
  return requisitar<TermoAceiteRegistro>('/termos/aceite', {
    metodo: 'POST',
    corpo: payload,
  });
}