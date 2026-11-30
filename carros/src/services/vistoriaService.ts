
import { api } from "./api";
import { criarCrudService } from "./crudService";
import type { Vistoria } from "../models/Vistoria";
import type { Locacao } from "../models/Locacao";
import { niveisCombustivel } from "../models/Vistoria";

const crud = criarCrudService<Vistoria>("/vistorias");

export const vistoriaService = {
  ...crud,

  listarPorLocacao: async (
    locacaoId: string
  ): Promise<Vistoria[]> =>
    (await api.get<Vistoria[]>("/vistorias", {
      params: { _where: JSON.stringify({ locacaoId: { eq: locacaoId } }) }
    })).data,

  criar: async (vistoria: Vistoria): Promise<Vistoria> => {
    const locacao = (
      await api.get<Locacao>(`/locacoes/${vistoria.locacaoId}`)
    ).data;

    const existentes = await crud.listar();

    if (existentes.some(
      (item) =>
        item.locacaoId === vistoria.locacaoId &&
        item.tipo === vistoria.tipo
    )) {
      throw new Error("Esta vistoria já foi registrada.");
    }

    if (
      !Number.isInteger(vistoria.km) ||
      vistoria.km < locacao.kmRetirada
    ) {
      throw new Error("Quilometragem inválida.");
    }

    if (!Number.isFinite(Date.parse(vistoria.data))) {
      throw new Error("Data de vistoria inválida.");
    }

    if (!niveisCombustivel.some(
      (item) => item.value === vistoria.nivelCombustivel
    )) {
      throw new Error("Nível de combustível inválido.");
    }

    return crud.criar(vistoria);
  }
};
