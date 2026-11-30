
import { api } from "./api";
import type { Locacao } from "../models/Locacao";
import { cnhValida } from "../models/Cliente";
import { calcularValorLocacao } from "../models/Locacao";
import type { Cliente } from "../models/Cliente";
import type { Veiculo } from "../models/Veiculo";
import type { Modelo } from "../models/Modelo";
import type { Categoria } from "../models/Categoria";
import type { Manutencao } from "../models/Manutencao";


async function prepararLocacao(
  locacao: Locacao
): Promise<Locacao> {

  if (!locacao.clienteId || !locacao.veiculoId) {
    throw new Error("Selecione um cliente e um veículo.");
  }

  const retirada = new Date(locacao.dataRetirada);
  const devolucao = new Date(locacao.dataDevolucaoPrevista);

  // RN02 - Validação das datas
  if (
    !Number.isFinite(retirada.getTime()) ||
    !Number.isFinite(devolucao.getTime()) ||
    devolucao.getTime() <= retirada.getTime()
  ) {
    throw new Error(
      "A devolução prevista deve ser posterior à retirada."
    );
  }

  const [cliente, veiculo, locacoes, manutencoes] =
    await Promise.all([
      api.get<Cliente>(`/clientes/${locacao.clienteId}`),

      api.get<Veiculo>(`/veiculos/${locacao.veiculoId}`),

      api.get<Locacao[]>("/locacoes", {
        params: {
          veiculoId: locacao.veiculoId,
          status: "ABERTA"
        }
      }),

      api.get<Manutencao[]>("/manutencoes", {
        params: {
          veiculoId: locacao.veiculoId
        }
      })
    ]);

  // RN03 - Validade da CNH
  if (
    !cnhValida(cliente.data.validadeCnh) ||
    !cnhValida(cliente.data.validadeCnh, retirada)
  ) {
    throw new Error(
      "Não é possível realizar a locação. A CNH do cliente está vencida ou estará vencida na retirada."
    );
  }

  // RN01 - Veículo já locado
  if (locacoes.data.length > 0) {
    throw new Error(
      "Este veículo já possui uma locação em aberto."
    );
  }

  // Veículo em manutenção
  if (manutencoes.data.some(
    (item) => item.status === "EM_ANDAMENTO"
  )) {
    throw new Error(
      "Este veículo está em manutenção."
    );
  }

  const modelo = await api.get<Modelo>(
    `/modelos/${veiculo.data.modeloId}`
  );

  const categoria = await api.get<Categoria>(
    `/categorias/${modelo.data.categoriaId}`
  );

  if (
    !Number.isFinite(categoria.data.valorLocacao) ||
    categoria.data.valorLocacao <= 0
  ) {
    throw new Error("Valor da diária inválido.");
  }

  return {
    dataRetirada: locacao.dataRetirada,
    dataDevolucaoPrevista: locacao.dataDevolucaoPrevista,
    clienteId: locacao.clienteId,
    veiculoId: locacao.veiculoId,
    kmRetirada: veiculo.data.kmRodado,
    status: "ABERTA",
    valorTotal: calcularValorLocacao(
      locacao.dataRetirada,
      locacao.dataDevolucaoPrevista,
      categoria.data.valorLocacao
    )
  };
}

export const locacaoService = {
  validarAbertura: async (
    locacao: Locacao
  ): Promise<Locacao> => {
    return prepararLocacao(locacao);
  },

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

