
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Table } from "../../components/Table";
import { Button } from "../../components/Button";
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
      .then(([l, c, v]) => {
        setLocacoes(l);
        setClientes(c);
        setVeiculos(v);
      })
      .catch(() => setErro("Erro ao carregar as locações."))
      .finally(() => setCarregando(false));
  }, []);

  return (
    <main className="container py-4">

      <div className="d-flex justify-content-between mb-4">
        <h1>Locações</h1>

        <Button
          label="Nova locação"
          variant="success"
          onClick={() => navigate("/locacoes/novo")}
        />
      </div>

      {erro && <Alert type="danger" message={erro} />}

      {carregando ? (
        <p>Carregando...</p>
      ) : (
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
                new Date(item.dataRetirada)
                  .toLocaleString("pt-BR")
            },
            {
              header: "Devolução prevista",
              render: (item) =>
                new Date(item.dataDevolucaoPrevista)
                  .toLocaleString("pt-BR")
            },
            {
              header: "Valor",
              render: (item) =>
                item.valorTotal.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL"
                })
            },
            {
              header: "Status",
              render: (item) => item.status
            },
            {
              header: "Ações",
              render: (item) => (
                <div className="d-flex gap-2">
                  <Button
                    label="Detalhes"
                    variant="primary"
                    onClick={() => navigate(`/locacoes/detalhes/${item.id}`)}
                  />
                  {item.status === "ABERTA" && (
                    <Button
                      label="Devolver"
                      variant="success"
                      onClick={() => navigate(`/locacoes/devolucao/${item.id}`)}
                    />
                  )}
                </div>
              )
            }
          ]}
          data={locacoes}
        />
      )}

    </main>
  );
}
