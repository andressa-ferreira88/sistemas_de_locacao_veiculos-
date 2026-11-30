
export interface Cliente {
  id?: string;
  nome: string;
  cpf: string;
  cnh: string;
  validadeCnh: string;
  telefone: string;
  email: string;
  endereco: string;
}

export const clienteInicial: Cliente = {
  nome: "",
  cpf: "",
  cnh: "",
  validadeCnh: "",
  telefone: "",
  email: "",
  endereco: ""
};
export function cnhValida(
  validadeCnh: string,
  dataReferencia: Date = new Date()
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(validadeCnh)) {
    return false;
  }

  const ano = dataReferencia.getFullYear();

  const mes = String(
    dataReferencia.getMonth() + 1
  ).padStart(2, "0");

  const dia = String(
    dataReferencia.getDate()
  ).padStart(2, "0");

  const dataAtual = `${ano}-${mes}-${dia}`;

  return validadeCnh >= dataAtual;
}