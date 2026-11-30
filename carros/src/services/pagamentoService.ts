
import { api } from "./api";
import { criarCrudService } from "./crudService";
import { locacaoService } from "./locacaoService";

import type { Pagamento } from "../models/Pagamento";

import {
  formasPagamento,
  statusPagamento
} from "../models/Pagamento";

const crud = criarCrudService<Pagamento>("/pagamentos");

async function validar(
  pagamento: Pagamento
): Promise<void> {

  if (
    !Number.isFinite(pagamento.valor) ||
    pagamento.valor <= 0
  ) {
    throw new Error("Informe um valor maior que zero.");
  }

  if (!Number.isFinite(Date.parse(pagamento.data))) {
    throw new Error("Informe uma data válida.");
  }

  if (!formasPagamento.some(
    (item) => item.value === pagamento.forma
  )) {
    throw new Error("Forma de pagamento inválida.");
  }

  if (!statusPagamento.some(
    (item) => item.value === pagamento.status
  )) {
    throw new Error("Status de pagamento inválido.");
  }

  const locacao = await locacaoService.buscarPorId(
    pagamento.locacaoId
  );

  if (locacao.status === "CANCELADA") {
    throw new Error(
      "Não é possível registrar pagamentos para uma locação cancelada."
    );
  }
}

export const pagamentoService = {
  ...crud,

  listarPorLocacao: async (
    locacaoId: string
  ): Promise<Pagamento[]> => {
    const resposta = await api.get<Pagamento[]>(
      "/pagamentos",
      {
        params: { locacaoId }
      }
    );

    return resposta.data;
  },

  criar: async (
    pagamento: Pagamento
  ): Promise<Pagamento> => {

    await validar(pagamento);

    return crud.criar({
      ...pagamento,
      valor: Math.round(pagamento.valor * 100) / 100
    });
  },

  atualizar: async (
    id: string,
    pagamento: Pagamento
  ): Promise<Pagamento> => {

    const atual = await crud.buscarPorId(id);

    const dados: Pagamento = {
      ...pagamento,
      id,
      locacaoId: atual.locacaoId,
      valor: Math.round(pagamento.valor * 100) / 100
    };

    await validar(dados);

    return crud.atualizar(id, dados);
  }
};
