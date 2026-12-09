export interface IndicadoresColaborador {
  perfil: "COLABORADOR";
  associados: {
    total: number;
    ativos: number;
    inativos: number;
  };
  eventos: {
    total: number;
    totalInscricoes: number;
  };
  reservas: {
    total: number;
  };
  financeiro: {
    totalMensalidades: number;
    pagas: number;
    pendentes: number;
    vencidas: number;
    valorTotal: number;
  };
}