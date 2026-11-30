
import { api } from "./api";
import type { Modelo } from "../models/Modelo";

export const modeloService = {
  listar: async (): Promise<Modelo[]> => {
    const resposta = await api.get<Modelo[]>("/modelos");
    return resposta.data;
  },

  buscarPorId: async (id: string): Promise<Modelo> => {
    const resposta = await api.get<Modelo>(`/modelos/${id}`);
    return resposta.data;
  },

  criar: async (modelo: Modelo): Promise<Modelo> => {
    const resposta = await api.post<Modelo>("/modelos", modelo);
    return resposta.data;
  },

  atualizar: async (id: string, modelo: Modelo): Promise<Modelo> => {
    const resposta = await api.put<Modelo>(`/modelos/${id}`, modelo);
    return resposta.data;
  },

  excluir: async (id: string): Promise<void> => {
    const resposta = await api.get<{ id: string }[]>("/veiculos", {
      params: { _where: JSON.stringify({ modeloId: { eq: id } }) }
    });

    if (resposta.data.length > 0) {
      throw new Error("Não é possível excluir um modelo com veículos vinculados.");
    }

    await api.delete(`/modelos/${id}`);
  }
};
