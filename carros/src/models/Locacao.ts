
export type StatusLocacao =
  | "ABERTA"
  | "FINALIZADA"
  | "CANCELADA";

export interface Locacao {
  id?: string;
  dataRetirada: string;
  dataDevolucaoPrevista: string;
  dataDevolucaoReal?: string;
  kmRetirada: number;
  kmDevolucao?: number;
  valorTotal: number;
  status: StatusLocacao;
  clienteId: string;
  veiculoId: string;
}

export const locacaoInicial: Locacao = {
  dataRetirada: "",
  dataDevolucaoPrevista: "",
  kmRetirada: 0,
  valorTotal: 0,
  status: "ABERTA",
  clienteId: "",
  veiculoId: ""
};

export function calcularDiarias(
  retirada: string,
  devolucao: string
): number {
  const diferenca =
    new Date(devolucao).getTime() -
    new Date(retirada).getTime();

  if (!Number.isFinite(diferenca) || diferenca <= 0) {
    return 0;
  }

  return Math.ceil(diferenca / 86400000);
}

export function calcularValorLocacao(
  retirada: string,
  devolucao: string,
  diaria: number
): number {
  return Math.round(
    calcularDiarias(retirada, devolucao) * diaria * 100
  ) / 100;
}
