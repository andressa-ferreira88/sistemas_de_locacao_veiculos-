
import { api } from "./api";
import { criarCrudService } from "./crudService";
import type { Contrato } from "../models/Contrato";

const crud = criarCrudService<Contrato>("/contratos");

export const contratoService = {
  ...crud,

  buscarPorLocacao: async (
    locacaoId: string
  ): Promise<Contrato | undefined> => {
    const resposta = await api.get<Contrato[]>("/contratos", {
      params: { _where: JSON.stringify({ locacaoId: { eq: locacaoId } }) }
    });

    return resposta.data[0];
  },

  criar: async (contrato: Contrato): Promise<Contrato> => {
    await api.get(`/locacoes/${contrato.locacaoId}`);

    const contratos = await crud.listar();

    if (contratos.some(
      (item) =>
        item.locacaoId === contrato.locacaoId ||
        item.numero === contrato.numero
    )) {
      throw new Error("Contrato já existente.");
    }

    return crud.criar(contrato);
  }
};
