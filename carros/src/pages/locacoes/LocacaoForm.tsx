
import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import { locacaoService } from "../../services/locacaoService";
import { manutencaoService } from "../../services/manutencaoService";

import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Card } from "../../components/Card";

import type { Cliente } from "../../models/Cliente";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Categoria } from "../../models/Categoria";
import type { Locacao } from "../../models/Locacao";

import {
    locacaoInicial,
    calcularDiarias,
    calcularValorLocacao
} from "../../models/Locacao";

import { clienteService } from "../../services/clienteService";
import { veiculoService } from "../../services/veiculoService";
import { modeloService } from "../../services/modeloService";
import { categoriaService } from "../../services/categoriaService";

export function LocacaoForm() {
    const navigate = useNavigate();

    const [locacao, setLocacao] =
        useState<Locacao>(locacaoInicial);

    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [modelos, setModelos] = useState<Modelo[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [indisponiveis, setIndisponiveis] =
        useState<string[]>([]);

    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [validando, setValidando] = useState(false);

    useEffect(() => {
        let ativo = true;

Promise.all([
  clienteService.listar(),
  veiculoService.listar(),
  modeloService.listar(),
  categoriaService.listar(),
  locacaoService.listarAbertas(),
  manutencaoService.listar()
])
  .then(([
    clientes,
    veiculos,
    modelos,
    categorias,
    locacoesAbertas,
    manutencoes
  ]) => {
    if (!ativo) return;

    setClientes(clientes);
    setVeiculos(veiculos);
    setModelos(modelos);
    setCategorias(categorias);

    const idsLocados = locacoesAbertas.map(
      (locacao) => locacao.veiculoId
    );

    const idsManutencao = manutencoes
      .filter(
        (item) => item.status === "EM_ANDAMENTO"
      )
      .map((item) => item.veiculoId);

    setIndisponiveis([
      ...idsLocados,
      ...idsManutencao
    ]);
  })
  .catch(() => {
    if (ativo) setErro("Erro ao carregar os dados da locação.");
  })
  .finally(() => {
    if (ativo) setCarregando(false);
  });

        return () => {
            ativo = false;
        };
    }, []);

    const veiculoSelecionado = veiculos.find(
        (veiculo) => veiculo.id === locacao.veiculoId
    );

    const modeloSelecionado = modelos.find(
        (modelo) =>
            modelo.id === veiculoSelecionado?.modeloId
    );

    const categoriaSelecionada = categorias.find(
        (categoria) =>
            categoria.id === modeloSelecionado?.categoriaId
    );

    const valorDiaria = categoriaSelecionada?.valorLocacao ?? 0;

    const diarias = calcularDiarias(
        locacao.dataRetirada,
        locacao.dataDevolucaoPrevista
    );

    const valorTotal = calcularValorLocacao(
        locacao.dataRetirada,
        locacao.dataDevolucaoPrevista,
        valorDiaria
    );

    function formatarValor(valor: number): string {
        return valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    function buscarNomeModelo(modeloId: string): string {
        return modelos.find(
            (modelo) => modelo.id === modeloId
        )?.nome ?? "Modelo não encontrado";
    }

    async function simular(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (validando) return;

        setErro("");
        setMensagem("");
        setValidando(true);

        try {
            const dados = await locacaoService.validarAbertura(locacao);

            setMensagem(
                "Locação válida. Valor previsto: " +
                formatarValor(dados.valorTotal)
            );
        } catch (error) {
            setErro(
                error instanceof Error
                    ? error.message
                    : "Não foi possível validar a locação."
            );
        } finally {
            setValidando(false);
        }
    }

    return (
        <main className="container py-4">

            <Card title="Nova locação">

                {erro && (
                    <Alert type="danger" message={erro} />
                )}

                {mensagem && (
                    <Alert type="success" message={mensagem} />
                )}

                {carregando ? (
                    <p>Carregando...</p>
                ) : (
                    <form onSubmit={simular}>

                        <Select
                            label="Cliente"
                            name="clienteId"
                            value={locacao.clienteId}
                            options={clientes.map((cliente) => ({
                                value: cliente.id ?? "",
                                label: cliente.nome
                            }))}
                            onChange={(value) =>
                                setLocacao({
                                    ...locacao,
                                    clienteId: value
                                })
                            }
                        />

                        <Select
                            label="Veículo"
                            name="veiculoId"
                            value={locacao.veiculoId}
                            options={veiculos
                                .filter((veiculo) =>
                                    veiculo.id &&
                                    !indisponiveis.includes(veiculo.id)
                                )
                                .map((veiculo) => ({
                                    value: veiculo.id ?? "",
                                    label: `${veiculo.placa} - ${buscarNomeModelo(veiculo.modeloId)}`
                                }))}
                            onChange={(value) =>
                                setLocacao({
                                    ...locacao,
                                    veiculoId: value
                                })
                            }
                        />

                        <div className="row">

                            <div className="col-md-6">
                                <Input
                                    label="Data e hora da retirada"
                                    name="dataRetirada"
                                    type="datetime-local"
                                    value={locacao.dataRetirada}
                                    onChange={(value) =>
                                        setLocacao({
                                            ...locacao,
                                            dataRetirada: value
                                        })
                                    }
                                />
                            </div>

                            <div className="col-md-6">
                                <Input
                                    label="Devolução prevista"
                                    name="dataDevolucaoPrevista"
                                    type="datetime-local"
                                    value={locacao.dataDevolucaoPrevista}
                                    onChange={(value) =>
                                        setLocacao({
                                            ...locacao,
                                            dataDevolucaoPrevista: value
                                        })
                                    }
                                />
                            </div>

                        </div>

                        <Card title="Resumo da locação">

                            <p>
                                Categoria: {categoriaSelecionada?.nome ?? "-"}
                            </p>

                            <p>
                                Valor da diária: {formatarValor(valorDiaria)}
                            </p>

                            <p>Quantidade de diárias: {diarias}</p>

                            <h4 className="text-success">
                                Valor previsto: {formatarValor(valorTotal)}
                            </h4>

                        </Card>

                        <div className="d-flex gap-2">

                            <Button
                                label="Simular locação"
                                type="submit"
                                variant="success"
                                disabled={validando}
                            />

                            <Button
                                label="Cancelar"
                                variant="secondary"
                                onClick={() => navigate("/locacoes")}
                            />

                        </div>

                    </form>
                )}

            </Card>

        </main>
    );
}
