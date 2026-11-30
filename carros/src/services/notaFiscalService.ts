
import { api } from "./api";
import { criarCrudService } from "./crudService";
import { locacaoService } from "./locacaoService";

import type { NotaFiscal } from "../models/NotaFiscal";

const crud = criarCrudService<NotaFiscal>("/notasFiscais");

export const notaFiscalService = {
  ...crud,

  buscarPorLocacao: async (
    locacaoId: string
  ): Promise<NotaFiscal | undefined> => {

    const resposta = await api.get<NotaFiscal[]>(
      "/notasFiscais",
      {
        params: { _where: JSON.stringify({ locacaoId: { eq: locacaoId } }) }
      }
    );

    return resposta.data[0];
  },

  criar: async (
    notaFiscal: NotaFiscal
  ): Promise<NotaFiscal> => {

    const locacao = await locacaoService.buscarPorId(
      notaFiscal.locacaoId
    );

    // RN05
    if (locacao.status !== "FINALIZADA") {
      throw new Error(
        "A nota fiscal só pode ser emitida para locações finalizadas."
      );
    }

    const notas = await crud.listar();

    if (notas.some(
      (item) => item.locacaoId === notaFiscal.locacaoId
    )) {
      throw new Error(
        "Esta locação já possui uma nota fiscal."
      );
    }

    const numero = `NF-${crypto.randomUUID()}`;

    if (notas.some(
      (item) => item.numero === numero
    )) {
      throw new Error("Número de nota fiscal duplicado.");
    }

    return crud.criar({
      numero,
      serie: "1",
      dataEmissao: new Date().toISOString(),
      valor: locacao.valorTotal,
      locacaoId: notaFiscal.locacaoId
    });
  },

  atualizar: async (
    id: string,
    notaFiscal: NotaFiscal
  ): Promise<NotaFiscal> => {

    const atual = await crud.buscarPorId(id);

    const locacao = await locacaoService.buscarPorId(
      atual.locacaoId
    );

    if (locacao.status !== "FINALIZADA") {
      throw new Error("A locação não está finalizada.");
    }

    return crud.atualizar(id, {
      ...atual,
      serie: notaFiscal.serie
    });
  }
};
