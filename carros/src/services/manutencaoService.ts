
import { api } from "./api";
import type { Manutencao } from "../models/Manutencao";
import type { Veiculo } from "../models/Veiculo";

async function validarVeiculo(veiculoId: string): Promise<void> {
    if (!veiculoId) {
        throw new Error("Selecione um veículo válido.");
    }

    await api.get<Veiculo>(`/veiculos/${veiculoId}`);
}

function prepararDados(manutencao: Manutencao): Manutencao {
    if (!manutencao.descricao.trim()) {
        throw new Error("Informe a descrição da manutenção.");
    }

    if (!manutencao.data || !Number.isFinite(Date.parse(manutencao.data))) {
        throw new Error("Informe uma data válida.");
    }

    if (
        !Number.isFinite(manutencao.valor) ||
        manutencao.valor < 0
    ) {
        throw new Error("Informe um valor válido.");
    }

    return {
        ...manutencao,
        descricao: manutencao.descricao.trim()
    };
}

export const manutencaoService = {
    listar: async (): Promise<Manutencao[]> => {
        const resposta = await api.get<Manutencao[]>("/manutencoes");
        return resposta.data;
    },

    buscarPorId: async (id: string): Promise<Manutencao> => {
        const resposta = await api.get<Manutencao>(
            `/manutencoes/${id}`
        );

        return resposta.data;
    },

    criar: async (
        manutencao: Manutencao
    ): Promise<Manutencao> => {
        const dados = prepararDados(manutencao);

        await validarVeiculo(dados.veiculoId);

        const resposta = await api.post<Manutencao>(
            "/manutencoes",
            dados
        );

        return resposta.data;
    },

    atualizar: async (
        id: string,
        manutencao: Manutencao
    ): Promise<Manutencao> => {
        const dados = prepararDados(manutencao);

        await validarVeiculo(dados.veiculoId);

        const resposta = await api.put<Manutencao>(
            `/manutencoes/${id}`,
            dados
        );

        return resposta.data;
    },
    listarPorVeiculo: async (
        veiculoId: string
    ): Promise<Manutencao[]> => {

        const resposta = await api.get<Manutencao[]>(
            "/manutencoes",
            {
                params: {
                    _where: JSON.stringify({ veiculoId: { eq: veiculoId } })
                }
            }
        );

        return resposta.data;
    },
    excluir: async (id: string): Promise<void> => {
        await api.delete(`/manutencoes/${id}`);
    }
};
