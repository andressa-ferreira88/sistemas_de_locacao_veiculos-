
import { api } from "./api";
import type { Cliente } from "../models/Cliente";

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
    const resposta = await api.post<Cliente>(
      "/clientes",
      cliente
    );

    return resposta.data;
  },

  atualizar: async (
    id: string,
    cliente: Cliente
  ): Promise<Cliente> => {
    const resposta = await api.put<Cliente>(
      `/clientes/${id}`,
      cliente
    );

    return resposta.data;
  },

  excluir: async (id: string): Promise<void> => {
    const resposta = await api.get<{ id: string }[]>(
      "/locacoes",
      {
        params: { clienteId: id }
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
