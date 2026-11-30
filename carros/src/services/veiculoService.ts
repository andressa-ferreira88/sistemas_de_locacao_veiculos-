
import { api } from "./api";
import type { Veiculo } from "../models/Veiculo";
import type { Modelo } from "../models/Modelo";

function normalizarPlaca(placa: string): string {
  return placa
    .trim()
    .toUpperCase()
    .replace(/[\s-]/g, "");
}

function normalizarChassi(chassi: string): string {
  return chassi
    .trim()
    .toUpperCase()
    .replace(/\s/g, "");
}

async function validarModelo(modeloId: string): Promise<void> {
  if (!modeloId) {
    throw new Error("Selecione um modelo válido.");
  }

  await api.get<Modelo>(`/modelos/${modeloId}`);
}

async function validarDuplicidade(
  veiculo: Veiculo,
  id?: string
): Promise<void> {

  const resposta = await api.get<Veiculo[]>("/veiculos");

  const placa = normalizarPlaca(veiculo.placa);
  const chassi = normalizarChassi(veiculo.chassi);

  const placaDuplicada = resposta.data.some(
    (item) =>
      normalizarPlaca(item.placa) === placa &&
      item.id !== id
  );

  if (placaDuplicada) {
    throw new Error(
      "Já existe um veículo cadastrado com esta placa."
    );
  }

  const chassiDuplicado = resposta.data.some(
    (item) =>
      normalizarChassi(item.chassi) === chassi &&
      item.id !== id
  );

  if (chassiDuplicado) {
    throw new Error(
      "Já existe um veículo cadastrado com este chassi."
    );
  }
}

function prepararDados(veiculo: Veiculo): Veiculo {
  const dados: Veiculo = {
    ...veiculo,
    placa: normalizarPlaca(veiculo.placa),
    chassi: normalizarChassi(veiculo.chassi),
    cor: veiculo.cor.trim()
  };

  if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(dados.placa)) {
    throw new Error("Informe uma placa válida.");
  }

  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(dados.chassi)) {
    throw new Error(
      "Informe um chassi válido com 17 caracteres."
    );
  }

  return dados;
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
    const dados = prepararDados(veiculo);

    await validarModelo(dados.modeloId);
    await validarDuplicidade(dados);

    const resposta = await api.post<Veiculo>(
      "/veiculos",
      dados
    );

    return resposta.data;
  },

  atualizar: async (
    id: string,
    veiculo: Veiculo
  ): Promise<Veiculo> => {
    const dados = prepararDados(veiculo);

    await validarModelo(dados.modeloId);
    await validarDuplicidade(dados, id);

    const resposta = await api.put<Veiculo>(
      `/veiculos/${id}`,
      dados
    );

    return resposta.data;
  },

  excluir: async (id: string): Promise<void> => {
    const [manutencoes, locacoes] = await Promise.all([
      api.get<{ id: string }[]>("/manutencoes", {
        params: { _where: JSON.stringify({ veiculoId: { eq: id } }) }
      }),

      api.get<{ id: string }[]>("/locacoes", {
        params: { _where: JSON.stringify({ veiculoId: { eq: id } }) }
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
