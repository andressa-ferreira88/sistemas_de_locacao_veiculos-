
export type TipoVistoria = "RETIRADA" | "DEVOLUCAO";

export type NivelCombustivel =
  | "VAZIO"
  | "UM_QUARTO"
  | "MEIO"
  | "TRES_QUARTOS"
  | "CHEIO";

export interface Vistoria {
  id?: string;
  tipo: TipoVistoria;
  data: string;
  km: number;
  nivelCombustivel: NivelCombustivel;
  observacoes: string;
  locacaoId: string;
}

export const vistoriaInicial: Vistoria = {
  tipo: "RETIRADA",
  data: "",
  km: 0,
  nivelCombustivel: "CHEIO",
  observacoes: "",
  locacaoId: ""
};

export const niveisCombustivel: {
  value: NivelCombustivel;
  label: string;
}[] = [
  { value: "VAZIO", label: "Vazio" },
  { value: "UM_QUARTO", label: "1/4" },
  { value: "MEIO", label: "1/2" },
  { value: "TRES_QUARTOS", label: "3/4" },
  { value: "CHEIO", label: "Cheio" }
];
