
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Table } from "../../components/Table";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Select } from "../../components/Select";
import { Card } from "../../components/Card";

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

  const [filtroStatus, setFiltroStatus] = useState("");
  const [filtroCliente, setFiltroCliente] = useState("");

  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    Promise.all([
      locacaoService.listar(),
      clienteService.listar(),
      veiculoService.listar()
    ])
      .then(([l, c, v]) => {
        setLocacoes(l);
        setClientes(c);
        setVeiculos(v);
      })
      .catch(() => {
        setErro("Erro ao carregar as locações.");
      })
      .finally(() => setCarregando(false));
  }, []);

  const locacoesFiltradas = locacoes.filter(
    (item) =>
      (!filtroStatus || item.status === filtroStatus) &&
      (!filtroCliente || item.clienteId === filtroCliente)
  );

  function formatarValor(valor: number): string {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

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

      {erro && <Alert type="danger" message={erro} />}

      <Card title="Filtros">

        <div className="row">

          <div className="col-md-5">
            <Select
              label="Status"
              name="filtroStatus"
              value={filtroStatus}
              options={[
                { value: "ABERTA", label: "Aberta" },
                { value: "FINALIZADA", label: "Finalizada" },
                { value: "CANCELADA", label: "Cancelada" }
              ]}
              onChange={setFiltroStatus}
            />
          </div>

          <div className="col-md-5">
            <Select
              label="Cliente"
              name="filtroCliente"
              value={filtroCliente}
              options={clientes.map((cliente) => ({
                value: cliente.id ?? "",
                label: cliente.nome
              }))}
              onChange={setFiltroCliente}
            />
          </div>

          <div className="col-md-2 d-flex align-items-center">
            <Button
              label="Limpar filtros"
              variant="secondary"
              onClick={() => {
                setFiltroStatus("");
                setFiltroCliente("");
              }}
            />
          </div>

        </div>

      </Card>

      {carregando ? (
        <p>Carregando...</p>
      ) : (
        <>
          <p className="text-muted">
            {locacoesFiltradas.length} locação(ões) encontrada(s).
          </p>

          <Table<Locacao>
            columns={[
              {
                header: "Cliente",
                render: (item) =>
                  clientes.find(
                    (c) => c.id === item.clienteId
                  )?.nome ?? "-"
              },
              {
                header: "Veículo",
                render: (item) =>
                  veiculos.find(
                    (v) => v.id === item.veiculoId
                  )?.placa ?? "-"
              },
              {
                header: "Retirada",
                render: (item) =>
                  formatarData(item.dataRetirada)
              },
              {
                header: "Devolução prevista",
                render: (item) =>
                  formatarData(item.dataDevolucaoPrevista)
              },
              {
                header: "Valor",
                render: (item) =>
                  formatarValor(item.valorTotal)
              },
              {
                header: "Status",
                render: (item) => (
                  <span className={`badge ${
                    item.status === "ABERTA"
                      ? "bg-primary"
                      : item.status === "FINALIZADA"
                        ? "bg-success"
                        : "bg-secondary"
                  }`}>
                    {item.status}
                  </span>
                )
              },
              {
                header: "Ações",
                render: (item) => (
                  <div className="d-flex gap-2">

                    <Button
                      label="Detalhes"
                      variant="primary"
                      onClick={() =>
                        navigate(`/locacoes/detalhes/${item.id}`)
                      }
                    />

                    {item.status === "ABERTA" && (
                      <Button
                        label="Devolver"
                        variant="success"
                        onClick={() =>
                          navigate(`/locacoes/devolucao/${item.id}`)
                        }
                      />
                    )}

                  </div>
                )
              }
            ]}
            data={locacoesFiltradas}
          />
        </>
      )}

    </main>
  );
}
