
import { api } from "./api";
import type { Veiculo } from "../models/Veiculo";
import type { Modelo } from "../models/Modelo";

async function validarModelo(modeloId: string): Promise<void> {
  if (!modeloId) {
    throw new Error("Selecione um modelo válido.");
  }

  await api.get<Modelo>(`/modelos/${modeloId}`);
}

export const veiculoService = {
  listar: async (): Promise<Veiculo[]> => {
    const resposta = await api.get<Veiculo[]>("/veiculos");
    return resposta.data;
  },

  buscarPorId: async (id: string): Promise<Veiculo> => {
    const resposta = await api.get<Veiculo>(
      `/veiculos/${id}`
    );

    return resposta.data;
  },

  criar: async (veiculo: Veiculo): Promise<Veiculo> => {
    await validarModelo(veiculo.modeloId);

    const resposta = await api.post<Veiculo>(
      "/veiculos",
      veiculo
    );

    return resposta.data;
  },

  atualizar: async (
    id: string,
    veiculo: Veiculo
  ): Promise<Veiculo> => {
    await validarModelo(veiculo.modeloId);

    const resposta = await api.put<Veiculo>(
      `/veiculos/${id}`,
      veiculo
    );

    return resposta.data;
  },

  excluir: async (id: string): Promise<void> => {
    const [manutencoes, locacoes] = await Promise.all([
      api.get<{ id: string }[]>("/manutencoes", {
        params: { veiculoId: id }
      }),

      api.get<{ id: string }[]>("/locacoes", {
        params: { veiculoId: id }
      })
    ]);

    if (manutencoes.data.length > 0) {
      throw new Error(
        "Não é possível excluir um veículo com manutenções vinculadas."
      );
    }

    if (locacoes.data.length > 0) {
      throw new Error(
        "Não é possível excluir um veículo com locações vinculadas."
      );
    }

    await api.delete(`/veiculos/${id}`);
  }
};
