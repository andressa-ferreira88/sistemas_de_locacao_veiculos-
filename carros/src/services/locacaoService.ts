
import { isAxiosError } from "axios";
import { api } from "./api";
import { criarCrudService } from "./crudService";

import type { Locacao } from "../models/Locacao";
import type { Vistoria } from "../models/Vistoria";
import type { Veiculo } from "../models/Veiculo";

import { calcularDiarias, calcularValorLocacao } from "../models/Locacao";

import { clienteService } from "./clienteService";
import { veiculoService } from "./veiculoService";
import { modeloService } from "./modeloService";
import { categoriaService } from "./categoriaService";
import { manutencaoService } from "./manutencaoService";
import { contratoService } from "./contratoService";
import { vistoriaService } from "./vistoriaService";

const crud = criarCrudService<Locacao>("/locacoes");

function dataLocal(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

async function removerRegistro(
  recurso: string,
  id: string
): Promise<void> {
  try {
    await api.delete(`${recurso}/${id}`);
  } catch (erro) {
    if (!isAxiosError(erro) || erro.response?.status !== 404) {
      throw erro;
    }
  }
}

type StatusVeiculo =
  | "DISPONIVEL"
  | "LOCADO"
  | "MANUTENCAO";

async function consultarDisponibilidade(): Promise<
  Record<string, StatusVeiculo>
> {
  const [veiculos, locacoes, manutencoes] =
    await Promise.all([
      veiculoService.listar(),
      crud.listar(),
      manutencaoService.listar()
    ]);

  const resultado: Record<string, StatusVeiculo> = {};

  for (const veiculo of veiculos) {
    if (!veiculo.id) continue;

    const locado = locacoes.some(
      (item) =>
        item.veiculoId === veiculo.id &&
        item.status === "ABERTA"
    );

    const emManutencao = manutencoes.some(
      (item) =>
        item.veiculoId === veiculo.id &&
        item.status === "EM_ANDAMENTO"
    );

    resultado[veiculo.id] = locado
      ? "LOCADO"
      : emManutencao
        ? "MANUTENCAO"
        : "DISPONIVEL";
  }

  return resultado;
}

async function listarDisponiveis(): Promise<Veiculo[]> {
  const [veiculos, locacoes, manutencoes] = await Promise.all([
    veiculoService.listar(),
    crud.listar(),
    manutencaoService.listar()
  ]);

  return veiculos.filter(
    (veiculo) =>
      !locacoes.some(
        (item) =>
          item.veiculoId === veiculo.id &&
          item.status === "ABERTA"
      ) &&
      !manutencoes.some(
        (item) =>
          item.veiculoId === veiculo.id &&
          item.status === "EM_ANDAMENTO"
      )
  );
}

async function prepararLocacao(
  locacao: Locacao,
  vistoria?: Vistoria
): Promise<Locacao> {
    if (!locacao.clienteId || !locacao.veiculoId) {
      throw new Error("Selecione o cliente e o veículo.");
    }

    const retirada = new Date(locacao.dataRetirada);
    const devolucao = new Date(locacao.dataDevolucaoPrevista);

    // RN02
    if (
      !Number.isFinite(retirada.getTime()) ||
      !Number.isFinite(devolucao.getTime()) ||
      devolucao <= retirada
    ) {
      throw new Error(
        "A devolução deve ser posterior à retirada."
      );
    }

    const [cliente, veiculo, disponiveis] = await Promise.all([
      clienteService.buscarPorId(locacao.clienteId),
      veiculoService.buscarPorId(locacao.veiculoId),
      listarDisponiveis()
    ]);

    // RN03
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(cliente.validadeCnh) ||
      cliente.validadeCnh < dataLocal(new Date()) ||
      cliente.validadeCnh < dataLocal(retirada)
    ) {
      throw new Error("A CNH do cliente está vencida ou inválida.");
    }

    // RN01 e disponibilidade
    if (!disponiveis.some(
      (item) => item.id === locacao.veiculoId
    )) {
      throw new Error("Veículo indisponível para locação.");
    }

    if (
      vistoria && (
        !Number.isInteger(vistoria.km) ||
        vistoria.km < veiculo.kmRodado
      )
    ) {
      throw new Error("Quilometragem de retirada inválida.");
    }

    const modelo = await modeloService.buscarPorId(
      veiculo.modeloId
    );

    const categoria = await categoriaService.buscarPorId(
      modelo.categoriaId
    );

    if (
      !Number.isFinite(categoria.valorLocacao) ||
      categoria.valorLocacao <= 0
    ) {
      throw new Error("Valor da diária inválido.");
    }

    return {
      clienteId: locacao.clienteId,
      veiculoId: locacao.veiculoId,
      dataRetirada: locacao.dataRetirada,
      dataDevolucaoPrevista: locacao.dataDevolucaoPrevista,
      kmRetirada: vistoria?.km ?? veiculo.kmRodado,
      status: "ABERTA",
      valorTotal: calcularValorLocacao(
        locacao.dataRetirada,
        locacao.dataDevolucaoPrevista,
        categoria.valorLocacao
      )
    };

}

export const locacaoService = {
  ...crud,

  listarDisponiveis,

  consultarDisponibilidade,

  listarAbertas: async (): Promise<Locacao[]> => {
    const locacoes = await crud.listar();
    return locacoes.filter((locacao) => locacao.status === "ABERTA");
  },

  validarAbertura: async (locacao: Locacao): Promise<Locacao> => {
    return prepararLocacao(locacao);
  },

  criar: async (
    locacao: Locacao,
    vistoria: Vistoria
  ): Promise<Locacao> => {

    const preparada = await prepararLocacao(locacao, vistoria);
    let locacaoId: string | undefined;
    let contratoId: string | undefined;
    let vistoriaId: string | undefined;


    try {
      const criada = await crud.criar(preparada);
      locacaoId = criada.id;
      if (!locacaoId) throw new Error("A API não retornou o ID da locação.");

      const contrato = await contratoService.criar({
        numero: `CT-${locacaoId}`,
        dataEmissao: dataLocal(new Date()),
        termos: "O cliente deverá devolver o veículo conforme as condições da locação.",
        locacaoId
      });
      contratoId = contrato.id;

      const retirada = await vistoriaService.criar({
        ...vistoria,
        id: undefined,
        locacaoId,
        tipo: "RETIRADA",
        data: criada.dataRetirada
      });
      vistoriaId = retirada.id;

      return criada;

    } catch (erro) {
      try {
        if (vistoriaId) await removerRegistro("/vistorias", vistoriaId);
        if (contratoId) await removerRegistro("/contratos", contratoId);
        if (locacaoId) await removerRegistro("/locacoes", locacaoId);
      } catch {
        throw new Error(
          "Falha ao registrar a locação. Verifique o banco de dados."
        );
      }

      throw erro;
    }
  },

  finalizar: async (
    id: string,
    dataDevolucao: string,
    vistoria: Vistoria
  ): Promise<Locacao> => {
  
    const locacao = await crud.buscarPorId(id);
  
    if (locacao.status !== "ABERTA") {
      throw new Error("Esta locação não está aberta.");
    }
  
    const diarias = calcularDiarias(
      locacao.dataRetirada,
      dataDevolucao
    );
  
    if (diarias === 0) {
      throw new Error("Data de devolução inválida.");
    }
  
    // RN04
    if (
      !Number.isInteger(vistoria.km) ||
      vistoria.km < locacao.kmRetirada
    ) {
      throw new Error(
        "A quilometragem de devolução não pode ser menor que a de retirada."
      );
    }
  
    const veiculo = await veiculoService.buscarPorId(
      locacao.veiculoId
    );
  
    if (vistoria.km < veiculo.kmRodado) {
      throw new Error(
        "A quilometragem informada é inferior à atual do veículo."
      );
    }
  
    const diariasPrevistas = calcularDiarias(
      locacao.dataRetirada,
      locacao.dataDevolucaoPrevista
    );
  
    if (diariasPrevistas === 0) {
      throw new Error("Período original da locação inválido.");
    }
  
    const diariaContratada = Math.round(
      locacao.valorTotal / diariasPrevistas * 100
    ) / 100;
  
    const valorTotal = calcularValorLocacao(
      locacao.dataRetirada,
      dataDevolucao,
      diariaContratada
    );
  
    const vistorias = await vistoriaService.listarPorLocacao(id);
  
    if (vistorias.some((item) => item.tipo === "DEVOLUCAO")) {
      throw new Error("A vistoria de devolução já existe.");
    }
  
    let vistoriaId: string | undefined;
  
    const dados: Locacao = {
      ...locacao,
      dataDevolucaoReal: dataDevolucao,
      kmDevolucao: vistoria.km,
      valorTotal,
      status: "FINALIZADA"
    };
  
    try {
      const devolucao = await vistoriaService.criar({
        ...vistoria,
        id: undefined,
        locacaoId: id,
        tipo: "DEVOLUCAO",
        data: dataDevolucao
      });
      vistoriaId = devolucao.id;
  
      await api.patch<Veiculo>(
        `/veiculos/${locacao.veiculoId}`,
        { kmRodado: vistoria.km }
      );
  
      return await crud.atualizar(id, dados);
  
    } catch (erro) {
      try {
        await crud.atualizar(id, locacao);
  
        await api.patch<Veiculo>(
          `/veiculos/${locacao.veiculoId}`,
          { kmRodado: veiculo.kmRodado }
        );
  
        if (vistoriaId) await removerRegistro("/vistorias", vistoriaId);
      } catch {
        throw new Error(
          "Falha na devolução. Verifique a integridade dos registros."
        );
      }
  
      throw erro;
    }
  },

  excluir: async (id: string): Promise<void> => {
    const dependentes = await Promise.all(
      ["contratos", "vistorias", "pagamentos", "notasFiscais"]
        .map((recurso) =>
          api.get<{ id: string }[]>(`/${recurso}`, {
            params: { _where: JSON.stringify({ locacaoId: { eq: id } }) }
          })
        )
    );

    if (dependentes.some((item) => item.data.length > 0)) {
      throw new Error(
        "A locação possui registros vinculados."
      );
    }

    await crud.excluir(id);
  }
};
