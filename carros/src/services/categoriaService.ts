
import { api } from "./api";
import type { Categoria } from "../models/Categoria";

export const categoriaService = {
  listar: async (): Promise<Categoria[]> => {
    const resposta = await api.get<Categoria[]>(
      "/categorias"
    );

    return resposta.data;
  },

  buscarPorId: async (id: string): Promise<Categoria> => {
    const resposta = await api.get<Categoria>(
      `/categorias/${id}`
    );

    return resposta.data;
  },

  criar: async (
    categoria: Categoria
  ): Promise<Categoria> => {
    const resposta = await api.post<Categoria>(
      "/categorias",
      categoria
    );

    return resposta.data;
  },

  atualizar: async (
    id: string,
    categoria: Categoria
  ): Promise<Categoria> => {
    const resposta = await api.put<Categoria>(
      `/categorias/${id}`,
      categoria
    );

    return resposta.data;
  },

  excluir: async (id: string): Promise<void> => {
    const resposta = await api.get<{ id: string }[]>(
      "/modelos",
      {
        params: { _where: JSON.stringify({ categoriaId: { eq: id } }) }
      }
    );

    if (resposta.data.length > 0) {
      throw new Error(
        "Não é possível excluir uma categoria com modelos vinculados."
      );
    }

    await api.delete(`/categorias/${id}`);
  }
};
