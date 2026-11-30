
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Modal } from "../../components/Modal";
import { Alert } from "../../components/Alert";

import type { Cliente } from "../../models/Cliente";
import { clienteService } from "../../services/clienteService";

export function ClienteList() {
    const navigate = useNavigate();

    const [clientes, setClientes] = useState<Cliente[]>([]);

    const [selecionado, setSelecionado] =
        useState<Cliente | null>(null);

    const [mensagem, setMensagem] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [excluindo, setExcluindo] = useState(false);

    useEffect(() => {
        clienteService.listar()
            .then(setClientes)
            .catch(() => {
                setErro("Erro ao carregar os clientes.");
            })
            .finally(() => setCarregando(false));
    }, []);

    function formatarData(data: string): string {
        const [ano, mes, dia] = data.split("-");

        return `${dia}/${mes}/${ano}`;
    }
    function formatarCpf(cpf: string): string {
        return cpf
            .replace(/\D/g, "")
            .replace(
                /(\d{3})(\d{3})(\d{3})(\d{2})/,
                "$1.$2.$3-$4"
            );
    }
    async function confirmarExclusao() {
        if (!selecionado?.id || excluindo) return;

        setErro("");
        setMensagem("");
        setExcluindo(true);

        try {
            await clienteService.excluir(selecionado.id);

            setClientes((lista) =>
                lista.filter(
                    (cliente) => cliente.id !== selecionado.id
                )
            );

            setMensagem("Cliente excluído com sucesso.");

        } catch (error) {
            setErro(
                error instanceof Error
                    ? error.message
                    : "Erro ao excluir o cliente."
            );
        } finally {
            setSelecionado(null);
            setExcluindo(false);
        }
    }

    return (
        <main className="container py-4">

            <div className="d-flex justify-content-between align-items-center mb-4">

                <h1>Clientes</h1>

                <Button
                    label="Novo cliente"
                    variant="success"
                    onClick={() => navigate("/clientes/novo")}
                />

            </div>

            {mensagem && (
                <Alert type="success" message={mensagem} />
            )}

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {carregando ? (
                <p>Carregando clientes...</p>
            ) : (
                <Table<Cliente>
                    columns={[
                        {
                            header: "Nome",
                            render: (cliente) => cliente.nome
                        },
                        {
                            header: "CPF",
                            render: (cliente) => formatarCpf(cliente.cpf)
                        },
                        {
                            header: "CNH",
                            render: (cliente) => cliente.cnh
                        },
                        {
                            header: "Validade da CNH",
                            render: (cliente) =>
                                formatarData(cliente.validadeCnh)
                        },
                        {
                            header: "Telefone",
                            render: (cliente) => cliente.telefone
                        },
                        {
                            header: "E-mail",
                            render: (cliente) => cliente.email
                        }
                    ]}
                    data={clientes}
                    onEdit={(cliente) =>
                        navigate(`/clientes/editar/${cliente.id}`)
                    }
                    onDelete={setSelecionado}
                />
            )}

            <Modal
                show={selecionado !== null}
                title="Confirmar exclusão"
                onClose={() => {
                    if (!excluindo) setSelecionado(null);
                }}
                onConfirm={confirmarExclusao}
            >
                Deseja realmente excluir o cliente
                {" "}{selecionado?.nome}?
            </Modal>

        </main>
    );
}
