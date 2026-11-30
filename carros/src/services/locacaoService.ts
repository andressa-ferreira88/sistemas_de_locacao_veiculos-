
import { api } from "./api";
import type { Locacao } from "../models/Locacao";

export const locacaoService = {
  listar: async (): Promise<Locacao[]> => {
    const resposta = await api.get<Locacao[]>("/locacoes");
    return resposta.data;
  },

  buscarPorId: async (id: string): Promise<Locacao> => {
    const resposta = await api.get<Locacao>(
      `/locacoes/${id}`
    );

    return resposta.data;
  },

  listarAbertas: async (): Promise<Locacao[]> => {
    const resposta = await api.get<Locacao[]>(
      "/locacoes",
      {
        params: { status: "ABERTA" }
      }
    );

    return resposta.data;
  }
};
