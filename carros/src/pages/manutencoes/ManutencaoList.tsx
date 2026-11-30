
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Modal } from "../../components/Modal";
import { Alert } from "../../components/Alert";

import type { Manutencao } from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";

import { manutencaoService } from "../../services/manutencaoService";
import { veiculoService } from "../../services/veiculoService";
import { modeloService } from "../../services/modeloService";

export function ManutencaoList() {
    const navigate = useNavigate();

    const [manutencoes, setManutencoes] =
        useState<Manutencao[]>([]);

    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [modelos, setModelos] = useState<Modelo[]>([]);

    const [selecionada, setSelecionada] =
        useState<Manutencao | null>(null);

    const [mensagem, setMensagem] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [excluindo, setExcluindo] = useState(false);

    useEffect(() => {
        Promise.all([
            manutencaoService.listar(),
            veiculoService.listar(),
            modeloService.listar()
        ])
            .then(([listaManutencoes, listaVeiculos, listaModelos]) => {
                setManutencoes(listaManutencoes);
                setVeiculos(listaVeiculos);
                setModelos(listaModelos);
            })
            .catch(() => {
                setErro("Erro ao carregar as manutenções.");
            })
            .finally(() => setCarregando(false));
    }, []);

    function buscarNomeVeiculo(veiculoId: string): string {
        const veiculo = veiculos.find(
            (item) => item.id === veiculoId
        );

        if (!veiculo) {
            return "Veículo não encontrado";
        }

        const modelo = modelos.find(
            (item) => item.id === veiculo.modeloId
        );

        return `${veiculo.placa} - ${modelo?.nome ?? ""}`;
    }

    function formatarData(data: string): string {
        const [ano, mes, dia] = data.split("-");
        return `${dia}/${mes}/${ano}`;
    }

    function formatarValor(valor: number): string {
        return valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    async function confirmarExclusao() {
        if (!selecionada?.id || excluindo) return;

        setErro("");
        setMensagem("");
        setExcluindo(true);

        try {
            await manutencaoService.excluir(selecionada.id);

            setManutencoes((lista) =>
                lista.filter(
                    (item) => item.id !== selecionada.id
                )
            );

            setMensagem("Manutenção excluída com sucesso.");

        } catch (error) {
            setErro(
                error instanceof Error
                    ? error.message
                    : "Erro ao excluir a manutenção."
            );
        } finally {
            setSelecionada(null);
            setExcluindo(false);
        }
    }

    return (
        <main className="container py-4">

            <div className="d-flex justify-content-between align-items-center mb-4">

                <h1>Manutenções</h1>

                <Button
                    label="Nova manutenção"
                    variant="success"
                    onClick={() => navigate("/manutencoes/novo")}
                />

            </div>

            {mensagem && (
                <Alert type="success" message={mensagem} />
            )}

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {carregando ? (
                <p>Carregando manutenções...</p>
            ) : (
                <Table<Manutencao>
                    columns={[
                        {
                            header: "Veículo",
                            render: (manutencao) =>
                                buscarNomeVeiculo(manutencao.veiculoId)
                        },
                        {
                            header: "Data",
                            render: (manutencao) =>
                                formatarData(manutencao.data)
                        },
                        {
                            header: "Descrição",
                            render: (manutencao) =>
                                manutencao.descricao
                        },
                        {
                            header: "Valor",
                            render: (manutencao) =>
                                formatarValor(manutencao.valor)
                        },
                        {
                            header: "Status",
                            render: (manutencao) =>
                                manutencao.status === "EM_ANDAMENTO"
                                    ? "Em andamento"
                                    : "Concluída"

                        }
                    ]}
                    data={manutencoes}
                    onEdit={(manutencao) =>
                        navigate(
                            `/manutencoes/editar/${manutencao.id}`
                        )
                    }
                    onDelete={setSelecionada}
                />
            )}

            <Modal
                show={selecionada !== null}
                title="Confirmar exclusão"
                onClose={() => {
                    if (!excluindo) setSelecionada(null);
                }}
                onConfirm={confirmarExclusao}
            >
                Deseja realmente excluir esta manutenção?
            </Modal>

        </main>
    );
}
