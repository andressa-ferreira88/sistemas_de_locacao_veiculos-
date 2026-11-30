
import { api } from "./api";
import type { Cliente } from "../models/Cliente";

function normalizarDocumento(documento: string): string {
  return documento.replace(/\D/g, "");
}

function prepararDados(cliente: Cliente): Cliente {
  const dados: Cliente = {
    ...cliente,
    nome: cliente.nome.trim(),
    cpf: normalizarDocumento(cliente.cpf),
    cnh: normalizarDocumento(cliente.cnh),
    telefone: cliente.telefone.trim(),
    email: cliente.email.trim().toLowerCase(),
    endereco: cliente.endereco.trim()
  };

  if (dados.cpf.length !== 11) {
    throw new Error(
      "O CPF deve possuir 11 dígitos."
    );
  }

  if (dados.cnh.length !== 11) {
    throw new Error(
      "A CNH deve possuir 11 dígitos."
    );
  }

  return dados;
}

async function validarDuplicidade(
  cliente: Cliente,
  id?: string
): Promise<void> {

  const resposta = await api.get<Cliente[]>("/clientes");

  const cpfDuplicado = resposta.data.some(
    (item) =>
      normalizarDocumento(item.cpf) === cliente.cpf &&
      item.id !== id
  );

  if (cpfDuplicado) {
    throw new Error(
      "Já existe um cliente cadastrado com este CPF."
    );
  }

  const cnhDuplicada = resposta.data.some(
    (item) =>
      normalizarDocumento(item.cnh) === cliente.cnh &&
      item.id !== id
  );

  if (cnhDuplicada) {
    throw new Error(
      "Já existe um cliente cadastrado com esta CNH."
    );
  }
}

export const clienteService = {
  listar: async (): Promise<Cliente[]> => {
    const resposta = await api.get<Cliente[]>("/clientes");
    return resposta.data;
  },

  buscarPorId: async (id: string): Promise<Cliente> => {
    const resposta = await api.get<Cliente>(
      `/clientes/${id}`
    );

    return resposta.data;
  },

  criar: async (cliente: Cliente): Promise<Cliente> => {
    const dados = prepararDados(cliente);

    await validarDuplicidade(dados);

    const resposta = await api.post<Cliente>(
      "/clientes",
      dados
    );

    return resposta.data;
  },

  atualizar: async (
    id: string,
    cliente: Cliente
  ): Promise<Cliente> => {
    const dados = prepararDados(cliente);

    await validarDuplicidade(dados, id);

    const resposta = await api.put<Cliente>(
      `/clientes/${id}`,
      dados
    );

    return resposta.data;
  },

  excluir: async (id: string): Promise<void> => {
    const resposta = await api.get<{ id: string }[]>(
      "/locacoes",
      {
        params: { _where: JSON.stringify({ clienteId: { eq: id } }) }
      }
    );

    if (resposta.data.length > 0) {
      throw new Error(
        "Não é possível excluir um cliente com locações vinculadas."
      );
    }

    await api.delete(`/clientes/${id}`);
  }
};
