
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";

import type { Locacao } from "../../models/Locacao";
import type { Cliente } from "../../models/Cliente";
import type { Veiculo } from "../../models/Veiculo";

import { locacaoService } from "../../services/locacaoService";
import { clienteService } from "../../services/clienteService";
import { veiculoService } from "../../services/veiculoService";

export function LocacaoList() {
  const navigate = useNavigate();

  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);

  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    Promise.all([
      locacaoService.listar(),
      clienteService.listar(),
      veiculoService.listar()
    ])
      .then(([locacoes, clientes, veiculos]) => {
        setLocacoes(locacoes);
        setClientes(clientes);
        setVeiculos(veiculos);
      })
      .catch(() => {
        setErro("Erro ao carregar as locações.");
      })
      .finally(() => setCarregando(false));
  }, []);

  function formatarData(data: string): string {
    return new Date(data).toLocaleString("pt-BR");
  }

  return (
    <main className="container py-4">

      <div className="d-flex justify-content-between align-items-center mb-4">

        <h1>Locações</h1>

        <Button
          label="Nova locação"
          variant="success"
          onClick={() => navigate("/locacoes/novo")}
        />

      </div>

      {erro && (
        <Alert type="danger" message={erro} />
      )}

      {carregando ? (
        <p>Carregando locações...</p>
      ) : (
        <Table<Locacao>
          columns={[
            {
              header: "Cliente",
              render: (locacao) =>
                clientes.find(
                  (cliente) =>
                    cliente.id === locacao.clienteId
                )?.nome ?? "Não encontrado"
            },
            {
              header: "Veículo",
              render: (locacao) =>
                veiculos.find(
                  (veiculo) =>
                    veiculo.id === locacao.veiculoId
                )?.placa ?? "Não encontrado"
            },
            {
              header: "Retirada",
              render: (locacao) =>
                formatarData(locacao.dataRetirada)
            },
            {
              header: "Devolução prevista",
              render: (locacao) =>
                formatarData(locacao.dataDevolucaoPrevista)
            },
            {
              header: "Valor total",
              render: (locacao) =>
                locacao.valorTotal.toLocaleString(
                  "pt-BR",
                  {
                    style: "currency",
                    currency: "BRL"
                  }
                )
            },
            {
              header: "Status",
              render: (locacao) => (
                <span className={`badge ${
                  locacao.status === "ABERTA"
                    ? "bg-primary"
                    : locacao.status === "FINALIZADA"
                      ? "bg-success"
                      : "bg-secondary"
                }`}>
                  {locacao.status}
                </span>
              )
            }
          ]}
          data={locacoes}
        />
      )}

    </main>
  );
}
