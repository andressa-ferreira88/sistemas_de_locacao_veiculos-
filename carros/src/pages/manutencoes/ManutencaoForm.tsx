
import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Card } from "../../components/Card";

import type { Manutencao } from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";

import { manutencaoInicial } from "../../models/Manutencao";

import { manutencaoService } from "../../services/manutencaoService";
import { veiculoService } from "../../services/veiculoService";
import { modeloService } from "../../services/modeloService";

export function ManutencaoForm() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [manutencao, setManutencao] =
        useState<Manutencao>(manutencaoInicial);

    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [modelos, setModelos] = useState<Modelo[]>([]);

    const [valor, setValor] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [falhaCarregamento, setFalhaCarregamento] =
        useState(false);

    useEffect(() => {
        let ativo = true;

        Promise.all([
            veiculoService.listar(),
            modeloService.listar(),
            id
                ? manutencaoService.buscarPorId(id)
                : Promise.resolve(manutencaoInicial)
        ])
            .then(([listaVeiculos, listaModelos, dados]) => {
                if (!ativo) return;

                setVeiculos(listaVeiculos);
                setModelos(listaModelos);
                setManutencao(dados);

                setValor(id ? String(dados.valor) : "");
            })
            .catch(() => {
                if (!ativo) return;

                setErro("Erro ao carregar os dados.");
                setFalhaCarregamento(true);
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, [id]);

    function buscarNomeModelo(modeloId: string): string {
        return modelos.find(
            (modelo) => modelo.id === modeloId
        )?.nome ?? "Modelo não encontrado";
    }

    async function salvar(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (salvando || carregando || falhaCarregamento) {
            return;
        }

        setErro("");

        if (
            !manutencao.veiculoId ||
            !manutencao.data ||
            !manutencao.descricao.trim()
        ) {
            setErro("Preencha todos os campos obrigatórios.");
            return;
        }

        if (!veiculos.some(
            (veiculo) => veiculo.id === manutencao.veiculoId
        )) {
            setErro("Selecione um veículo válido.");
            return;
        }

        const valorNumerico = Number(valor.replace(",", "."));

        if (
            !valor.trim() ||
            !Number.isFinite(valorNumerico) ||
            valorNumerico < 0
        ) {
            setErro("Informe um valor de manutenção válido.");
            return;
        }

        const dados: Manutencao = {
            ...manutencao,
            descricao: manutencao.descricao.trim(),
            valor: valorNumerico
        };

        setSalvando(true);

        try {
            if (id) {
                await manutencaoService.atualizar(id, dados);
            } else {
                await manutencaoService.criar(dados);
            }

            navigate("/manutencoes");

        } catch (error) {
            setErro(
                error instanceof Error
                    ? error.message
                    : "Não foi possível salvar a manutenção."
            );
        } finally {
            setSalvando(false);
        }
    }

    return (
        <main className="container py-4">

            <Card
                title={
                    id
                        ? "Editar manutenção"
                        : "Cadastrar manutenção"
                }
            >

                {erro && (
                    <Alert type="danger" message={erro} />
                )}

                {carregando ? (
                    <p>Carregando...</p>
                ) : falhaCarregamento ? (
                    <Button
                        label="Voltar"
                        variant="secondary"
                        onClick={() => navigate("/manutencoes")}
                    />
                ) : (
                    <form onSubmit={salvar}>

                        <Select
                            label="Veículo"
                            name="veiculoId"
                            value={manutencao.veiculoId}
                            options={veiculos.map((veiculo) => ({
                                value: veiculo.id ?? "",
                                label: `${veiculo.placa} - ${buscarNomeModelo(veiculo.modeloId)}`
                            }))}
                            onChange={(value) =>
                                setManutencao({
                                    ...manutencao,
                                    veiculoId: value
                                })
                            }
                        />

                        <div className="row">

                            <div className="col-md-6">
                                <Input
                                    label="Data da manutenção"
                                    name="data"
                                    type="date"
                                    value={manutencao.data}
                                    onChange={(value) =>
                                        setManutencao({
                                            ...manutencao,
                                            data: value
                                        })
                                    }
                                />
                            </div>

                            <div className="col-md-6">
                                <Input
                                    label="Valor da manutenção (R$)"
                                    name="valor"
                                    value={valor}
                                    placeholder="Ex.: 250.00"
                                    onChange={setValor}
                                />
                            </div>

                        </div>
                        <Select
                            label="Status da manutenção"
                            name="status"
                            value={manutencao.status ?? "CONCLUIDA"}
                            options={[
                                {
                                    value: "EM_ANDAMENTO",
                                    label: "Em andamento"
                                },
                                {
                                    value: "CONCLUIDA",
                                    label: "Concluída"
                                }
                            ]}
                            onChange={(value) => {
                                if (
                                    value === "EM_ANDAMENTO" ||
                                    value === "CONCLUIDA"
                                ) {
                                    setManutencao({
                                        ...manutencao,
                                        status: value
                                    });
                                }
                            }}
                        />
                        <TextArea
                            label="Descrição da manutenção"
                            name="descricao"
                            value={manutencao.descricao}
                            rows={4}
                            onChange={(value) =>
                                setManutencao({
                                    ...manutencao,
                                    descricao: value
                                })
                            }
                        />


                        <div className="d-flex gap-2">

                            <Button
                                label="Salvar"
                                variant="success"
                                type="submit"
                                disabled={salvando}
                            />

                            <Button
                                label="Cancelar"
                                variant="secondary"
                                onClick={() => navigate("/manutencoes")}
                            />

                        </div>

                    </form>
                )}

            </Card>

        </main>
    );
}
