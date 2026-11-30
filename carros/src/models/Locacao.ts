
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
  dataRetirada: string,
  dataDevolucao: string
): number {
  const inicio = new Date(dataRetirada).getTime();
  const fim = new Date(dataDevolucao).getTime();

  if (
    !Number.isFinite(inicio) ||
    !Number.isFinite(fim) ||
    fim <= inicio
  ) {
    return 0;
  }

  const diferenca = fim - inicio;
  const milissegundosPorDia = 24 * 60 * 60 * 1000;

  return Math.ceil(diferenca / milissegundosPorDia);
}

export function calcularValorLocacao(
  dataRetirada: string,
  dataDevolucao: string,
  valorDiaria: number
): number {
  const diarias = calcularDiarias(
    dataRetirada,
    dataDevolucao
  );

  return Math.round(diarias * valorDiaria * 100) / 100;
}
